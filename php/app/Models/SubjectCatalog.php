<?php
namespace App\Models;

defined('UITK_APP') || exit;

/**
 * The fixed list of topics and the cards on the home page.
 * They live in code rather than the database because they change only when the site is updated.
 */
class SubjectCatalog
{
    /** @return Subject[] */
    public static function all(): array
    {
        return [
            new Subject(201, 'GitHub Basics', 'Beginner', 'Version control basics and working on shared code.', 'github_mastery.webp'),
            new Subject(202, 'Advanced Debugging', 'Advanced', 'Debugging tools and techniques for harder problems.', 'debugging_Secrets.webp'),
            new Subject(203, 'Cloud Deployment', 'Intermediate', 'Deploy applications to AWS, Azure, and Google Cloud.', 'cloud_tools.webp'),
            new Subject(204, 'Team Collaboration', 'Beginner', 'Communication and agile ways of working in a team.', 'soft_skills.webp'),
            new Subject(205, 'Database Design', 'Intermediate', 'SQL, NoSQL and making queries faster.', 'cloud_tools.webp'),
            new Subject(206, 'Clean Code Practices', 'Beginner', 'Writing code that is easy to read and change.', 'debugging_Secrets.webp'),
            new Subject(207, 'Command Line Mastery', 'Intermediate', 'Using the terminal and writing shell scripts.', 'productivity_hacks.webp'),
            new Subject(208, 'Documentation Best Practices', 'Beginner', 'Writing technical documentation people can follow.', 'github_mastery.webp'),
        ];
    }

    /** Cards shown on the home page: [title, description, image, alt text]. */
    public static function featured(): array
    {
        return [
            ['GitHub Mastery', 'Learn version control and project collaboration.', 'github_mastery.webp', 'GitHub Mastery'],
            ['Debugging Secrets', 'Techniques to find and fix bugs in your code.', 'debugging_Secrets.webp', 'Debugging Secrets'],
            ['Cloud Tools', 'An introduction to Google Cloud, AWS and similar platforms.', 'cloud_tools.webp', 'Cloud Tools'],
            ['Soft Skills', 'Communication, teamwork, and adaptability.', 'soft_skills.webp', 'Soft Skills'],
            ['Productivity Hacks', 'Tips to manage your time and workflow.', 'productivity_hacks.webp', 'Productivity Hacks'],
            ['Database & UI Design', 'How to plan a database structure and a simple interface that sits on top of it.', 'productivity_hacks.webp', 'Database & UI Design'],
        ];
    }
}
