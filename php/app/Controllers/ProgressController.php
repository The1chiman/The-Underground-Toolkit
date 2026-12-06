<?php
namespace App\Controllers;

use App\Core\Controller;
use App\Core\Session;
use App\Core\Validator;
use App\Models\Subject;
use App\Models\Progress;
use App\Models\SubjectCatalog;

defined('UITK_APP') || exit;

/** Pages and endpoints about learning progress: resources, dashboard, the lesson page and saving a part. */
class ProgressController extends Controller
{
    public function resources(): void
    {
        $userId = Session::userId();
        $this->render('pages/resources', [
            'title' => 'Resources | The Underground IT Toolkit',
            'description' => 'All eight topics in The Underground IT Toolkit, from GitHub basics to the command line, each marked Beginner, Intermediate or Advanced.',
            'styles' => ['resources.css'],
            'current' => 'resources',
            'subjects' => SubjectCatalog::all(),
            // Guests see 0% everywhere and the database is not touched
            'finished' => $userId ? (new Progress())->finishedPartsBySubject($userId) : [],
        ]);
    }

    public function dashboard(): void
    {
        $this->requireLogin();
        $this->render('pages/dashboard', [
            'title' => 'Dashboard | The Underground IT Toolkit',
            'description' => 'See how many parts of each topic you have finished in The Underground IT Toolkit.',
            'styles' => ['dashboard.css'],
            'current' => 'dashboard',
            'fullName' => Session::userName(),
            'subjects' => SubjectCatalog::all(),
            'finished' => (new Progress())->finishedPartsBySubject(Session::userId()),
        ]);
    }

    public function learning(): void
    {
        $this->render('pages/learning', [
            'title' => 'Learning | The Underground IT Toolkit',
            'description' => 'Lesson parts for one topic in The Underground IT Toolkit. Mark each part as done to track your progress.',
            'styles' => ['home.css', 'learning.css'],
            'scripts' => ['https://code.jquery.com/jquery-3.7.1.min.js', 'https://cdn.jsdelivr.net/npm/sweetalert2@11.22.4/dist/sweetalert2.all.min.js', 'js/php/Csrf.js', 'js/php/LessonProgress.js'],
        ]);
    }

    /** POST update_progress.php: answers with JSON for js/php/LessonProgress.js. */
    public function markDone(): void
    {
        if (!$this->isPost()) {
            $this->json(['status' => 'error', 'message' => 'Use POST.'], 405);
            return;
        }
        if (!$this->checkCsrf(true)) {
            return;
        }
        if (!Session::isLoggedIn()) {
            $this->json(['status' => 'error', 'message' => 'User not logged in'], 401);
            return;
        }
        $subjectIds = array_map(fn($subject) => $subject->id, SubjectCatalog::all());
        $subjectId = Validator::intInRange($_POST['subject_id'] ?? null, min($subjectIds), max($subjectIds));
        $cardId = Validator::intInRange($_POST['card_id'] ?? null, 1, Subject::PARTS);
        if ($subjectId === null || !in_array($subjectId, $subjectIds, true) || $cardId === null) {
            $this->json(['status' => 'error', 'message' => 'That lesson part does not exist.'], 400);
            return;
        }
        // The user always comes from the session, never from the request
        $percent = (new Progress())->markDone(Session::userId(), $subjectId, $cardId);
        $this->json(['status' => 'success', 'progress' => $percent]);
    }
}
