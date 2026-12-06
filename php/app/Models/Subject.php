<?php
namespace App\Models;

defined('UITK_APP') || exit;

/**
 * One learning topic (for example "GitHub Basics"). Each topic has four parts,
 * and every finished part is worth 25% of the topic.
 */
class Subject
{
    public const PARTS = 4;

    public function __construct(
        public readonly int $id,
        public readonly string $title,
        public readonly string $level,
        public readonly string $description,
        public readonly string $image
    ) {
    }

    /** Percentage for a number of finished parts, calculated the same way as before (25 per part). */
    public static function percent(int|float|string $finishedParts): float
    {
        return ($finishedParts / self::PARTS) * 100;
    }
}
