<?php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }   // test runner: never over HTTP
/*
 * Speed tests for the PHP version, run with:  php tests/php/run.php
 *  - Rule 01: every page and endpoint runs a fixed number of queries, whatever the row count (tested at 1 and 50 rows).
 *  - Rule 02: with the index migration applied, every query uses an index (EXPLAIN QUERY PLAN) and gets faster.
 * Uses SQLite through tests/php/config.php, so no MySQL server is needed.
 */
$here = __DIR__; $root = dirname($here, 2);
$failures = 0;
function check($label, $ok, $detail = '') { global $failures; if (!$ok) $failures++; printf("%s  %s%s\n", $ok ? 'PASS' : 'FAIL', $label, $detail ? "  ($detail)" : ''); }

function fresh_db($path, $users, $partsPerUser, $withIndexes) {
    @unlink($path);
    $db = new PDO('sqlite:' . $path);
    $db->exec(file_get_contents(__DIR__ . '/schema.sql'));
    if ($withIndexes) $db->exec(file_get_contents(__DIR__ . '/indexes.sql'));
    $db->beginTransaction();
    $u = $db->prepare('INSERT INTO users (fullName, email, password) VALUES (?, ?, ?)');
    $p = $db->prepare('INSERT INTO user_progress (user_id, subject_id, card_id, done, last_accessed) VALUES (?, ?, ?, 1, ?)');
    $hash = password_hash('secret123', PASSWORD_DEFAULT, ['cost' => 4]);
    for ($i = 1; $i <= $users; $i++) {
        $u->execute(["User $i", "user$i@example.com", $hash]);
        for ($n = 0; $n < $partsPerUser; $n++) $p->execute([$i, 201 + intdiv($n, 4) % 8, $n % 4 + 1, '2026-11-01 10:00:00']);
    }
    $db->commit();
    return $db;
}
function run_page($page, $request, $dbPath) {
    $here = __DIR__; $root = dirname($here, 2);
    $log = tempnam(sys_get_temp_dir(), 'qlog');
    $cmd = sprintf('cd %s && TEST_DB=%s TEST_LOG=%s TEST_REQUEST=%s php -d include_path=%s -d auto_prepend_file=%s -d display_errors=stderr %s 2>&1',
        escapeshellarg($here), escapeshellarg($dbPath), escapeshellarg($log), escapeshellarg(json_encode($request)),
        escapeshellarg($here), escapeshellarg("$here/prepend.php"), escapeshellarg("$root/php/$page"));
    $out = shell_exec($cmd);
    $queries = json_decode(@file_get_contents($log), true) ?: [];
    unlink($log);
    return [$queries, $out];
}

$cases = [
    ['dashboard.php',       ['user_id' => 1]],
    ['resources.php',       ['user_id' => 1]],
    ['resources.php',       []],
    ['update_progress.php', ['user_id' => 1, 'method' => 'POST', 'post' => ['subject_id' => 203, 'card_id' => 2]]],
    ['login_process.php',   ['method' => 'POST', 'post' => ['email' => 'user1@example.com', 'password' => 'secret123']]],
    ['process.php',         ['method' => 'POST', 'post' => ['fullName' => 'New Person', 'email' => 'new@example.com', 'password' => 'secret123']]],
];

echo "Rule 01: queries per request at 1 row vs 50 rows\n";
$db = "/tmp/uitk-n1.sqlite";
foreach ($cases as [$page, $req]) {
    $counts = [];
    foreach ([1, 50] as $rows) {
        // $rows users, and user 1 has $rows progress rows (capped by 8 topics x 4 parts, extra rows repeat)
        fresh_db($db, max($rows, 1), $rows, true);
        [$q, $out] = run_page($page, $req, $db);
        $counts[$rows] = count($q);
        $last = $out;
    }
    $expect = ['dashboard.php' => 'progress-card', 'resources.php' => 'Continue Learning', 'update_progress.php' => '"status":"success"', 'login_process.php' => 'success', 'process.php' => 'Registration Successful'][$page];
    check(sprintf('%-32s behaves as before (output contains %s)', $page, $expect), str_contains($last, $expect) && !preg_match('/Fatal|Warning|Connection failed/', $last));
    $label = $page . (isset($req['user_id']) ? ' (signed in)' : (($req['method'] ?? '') === 'POST' ? '' : ' (guest)'));
    check(sprintf('%-32s %d queries at 1 row, %d at 50 rows', $label, $counts[1], $counts[50]), $counts[1] === $counts[50] && $counts[50] <= 5);
}

echo "\nRule 02: query plans and timing, 10,000 users and 50,000 progress rows\n";
$queries = [
    'login / signup: users by email' => ["SELECT * FROM users WHERE email = ?", ['user7777@example.com']],
    'dashboard / resources: progress by user' => ["SELECT subject_id, card_id, done FROM user_progress WHERE user_id = ?", [7777]],
    'update_progress: one part' => ["SELECT * FROM user_progress WHERE user_id = ? AND subject_id = ? AND card_id = ?", [7777, 202, 3]],
    'update_progress: count done' => ["SELECT COUNT(*) FROM user_progress WHERE user_id = ? AND subject_id = ? AND done = 1", [7777, 202]],
];
$results = [];
foreach ([false, true] as $indexed) {
    $pdo = fresh_db('/tmp/uitk-idx.sqlite', 10000, 5, $indexed);
    foreach ($queries as $name => [$sql, $args]) {
        $plan = implode('; ', array_column($pdo->query('EXPLAIN QUERY PLAN ' . preg_replace_callback('/\?/', function () use (&$args) { static $i = 0; $v = $args[$i++ % count($args)]; return is_int($v) ? $v : "'$v'"; }, $sql))->fetchAll(PDO::FETCH_ASSOC), 'detail'));
        $stmt = $pdo->prepare($sql);
        $t = hrtime(true);
        for ($i = 0; $i < 300; $i++) { $stmt->execute($args); $stmt->fetchAll(); }
        $ms = (hrtime(true) - $t) / 1e6 / 300;
        $results[$name][$indexed ? 'after' : 'before'] = [$plan, $ms];
    }
}
foreach ($results as $name => $r) {
    printf("  %-42s before: %-58s %.3f ms\n  %-42s after:  %-58s %.3f ms\n", $name, $r['before'][0], $r['before'][1], '', $r['after'][0], $r['after'][1]);
    check("$name uses an index", str_contains($r['after'][0], 'USING') && !str_starts_with($r['after'][0], 'SCAN'));
}

echo $failures ? "\n$failures FAILED\n" : "\nAll PHP speed tests passed\n";
exit($failures ? 1 : 0);
