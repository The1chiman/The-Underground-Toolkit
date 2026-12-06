<?php
defined('UITK_APP') || exit;   // only through the app (test database stand-in)
// Test-only stand-in for the real config.php.
// The pages call require_once('config.php'); when this folder is first on the include_path,
// they get this SQLite database with a query counter instead of MySQL. Real config.php is untouched.
class CountingStatement extends PDOStatement {
    protected function __construct() {}
    public function execute(?array $params = null): bool {
        $GLOBALS['__query_log'][] = $this->queryString;
        return parent::execute($params);
    }
}
class CountingPDO extends PDO {
    public function query(string $sql, ?int $mode = null, mixed ...$args): PDOStatement|false {
        $GLOBALS['__query_log'][] = $sql;
        return $mode === null ? parent::query($sql) : parent::query($sql, $mode, ...$args);
    }
    public function exec(string $sql): int|false {
        $GLOBALS['__query_log'][] = $sql;
        return parent::exec($sql);
    }
}
$GLOBALS['__query_log'] = $GLOBALS['__query_log'] ?? [];
$db = new CountingPDO('sqlite:' . (getenv('TEST_DB') ?: '/tmp/uitk-test.sqlite'));
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$db->setAttribute(PDO::ATTR_STATEMENT_CLASS, ['CountingStatement']);
$db->sqliteCreateFunction('NOW', fn() => date('Y-m-d H:i:s'), 0);
