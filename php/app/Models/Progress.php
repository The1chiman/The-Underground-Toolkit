<?php
namespace App\Models;

use App\Core\Model;
use PDO;

defined('UITK_APP') || exit;

/** Reads and writes the user_progress table: which parts of which topics each user has finished. */
class Progress extends Model
{
    /**
     * One query for all of a user's progress.
     * @return array<int, int|float> finished parts per subject id
     */
    public function finishedPartsBySubject(int $userId): array
    {
        $stmt = $this->db->prepare("SELECT subject_id, card_id, done FROM user_progress WHERE user_id = :user_id");
        $stmt->execute([':user_id' => $userId]);

        $bySubject = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $bySubject[$row['subject_id']][$row['card_id']] = $row['done'];
        }
        return array_map('array_sum', $bySubject);
    }

    /**
     * Mark one part as done and return the topic's new percentage.
     */
    public function markDone(int $userId, $subjectId, $cardId): float
    {
        $stmt = $this->db->prepare("SELECT * FROM user_progress WHERE user_id = ? AND subject_id = ? AND card_id = ?");
        $stmt->execute([$userId, $subjectId, $cardId]);
        $existing = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($existing) {
            $stmt = $this->db->prepare("UPDATE user_progress SET done = 1, last_accessed = NOW() WHERE user_id = ? AND subject_id = ? AND card_id = ?");
            $stmt->execute([$userId, $subjectId, $cardId]);
        } else {
            $stmt = $this->db->prepare("INSERT INTO user_progress (user_id, subject_id, card_id, done) VALUES (?, ?, ?, 1)");
            $stmt->execute([$userId, $subjectId, $cardId]);
        }

        $stmt = $this->db->prepare("SELECT COUNT(*) FROM user_progress WHERE user_id = ? AND subject_id = ? AND done = 1");
        $stmt->execute([$userId, $subjectId]);
        return Subject::percent($stmt->fetchColumn());
    }
}
