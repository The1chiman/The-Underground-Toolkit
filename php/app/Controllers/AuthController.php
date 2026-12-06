<?php
namespace App\Controllers;

use App\Core\Controller;
use App\Core\SecurityLog;
use App\Core\Session;
use App\Core\Validator;
use App\Models\RateLimiter;
use App\Models\User;
use PDOException;

defined('UITK_APP') || exit;

/** Sign in, sign up and log out. The POST handlers answer with the plain-text messages the forms expect. */
class AuthController extends Controller
{
    private const FORM_SCRIPTS = [
        'https://code.jquery.com/jquery-3.7.1.min.js',
        'https://cdn.jsdelivr.net/npm/sweetalert2@11.22.4/dist/sweetalert2.all.min.js',
        'js/php/Csrf.js',
        'js/php/FormController.js',
    ];

    public function showLogin(): void
    {
        $this->render('pages/login', [
            'title' => 'Login | The Underground IT Toolkit',
            'description' => 'Sign in to The Underground IT Toolkit to see your progress.',
            'styles' => ['login.css'],
            'current' => 'login',
            'scripts' => [...self::FORM_SCRIPTS, 'js/php/LoginForm.js'],
        ]);
    }

    public function showSignup(): void
    {
        $this->render('pages/signup', [
            'title' => 'Sign Up | The Underground IT Toolkit',
            'description' => 'Create an account on The Underground IT Toolkit to save your progress through each topic.',
            'styles' => ['signup.css'],
            'scripts' => [...self::FORM_SCRIPTS, 'js/php/SignupForm.js'],
        ]);
    }

    /** POST login_process.php */
    public function login(): void
    {
        if (!$this->isPost()) {
            $this->text('No data received.', 405);
            return;
        }
        if (!$this->checkCsrf()) {
            return;
        }
        $email = $this->input('email');
        $password = $this->input('password');
        if ($email === '' || $password === '') {
            $this->text('Missing email or password.', 400);
            return;
        }

        $limiter = new RateLimiter();
        if ($limiter->tooManyLogins($email)) {
            SecurityLog::event('login_locked', ['account' => SecurityLog::emailRef($email)]);
            $this->text('Too many sign-in attempts. Wait 15 minutes and try again.', 429);
            return;
        }

        $user = (new User())->authenticate($email, $password);
        if ($user === null) {
            $limiter->record('login', $email);
            SecurityLog::event('login_failed', ['account' => SecurityLog::emailRef($email)]);
            $this->text('Invalid email or password.', 401);
            return;
        }

        $limiter->clearLogins($email);
        Session::login((int) $user['id'], $user['fullName']);
        SecurityLog::event('login_success', ['user_id' => (int) $user['id']]);
        $this->text('success');
    }

    /** POST process.php */
    public function register(): void
    {
        if (!$this->isPost()) {
            $this->text('No data received.', 405);
            return;
        }
        if (!$this->checkCsrf()) {
            return;
        }
        $fullName = $this->input('fullName');
        $email = $this->input('email');
        $password = $this->input('password');

        $limiter = new RateLimiter();
        if ($limiter->tooManySignups()) {
            SecurityLog::event('signup_locked');
            $this->text('Too many new accounts from this connection. Try again in an hour.', 429);
            return;
        }
        $problem = Validator::signup($fullName, $email, $password);
        if ($problem !== null) {
            $this->text($problem, 400);
            return;
        }

        try {
            $users = new User();
            if ($users->emailExists($email)) {
                $limiter->record('signup', $email);
                $this->text('Email already registered!', 409);
            } elseif ($users->create($fullName, $email, $password)) {
                $limiter->record('signup', $email);
                SecurityLog::event('signup', ['account' => SecurityLog::emailRef($email)]);
                $this->text('Registration Successful!');
            } else {
                $this->text('Registration failed. Please try again.', 500);
            }
        } catch (PDOException $e) {
            error_log('[uitk] Sign-up failed: ' . $e->getMessage());
            $this->text('Registration failed. Please try again.', 500);
        }
    }

    /** GET shows a confirm button; only a POST with a valid token logs out. */
    public function logout(): void
    {
        if (!$this->isPost()) {
            if (!Session::isLoggedIn()) {
                $this->redirect('login.php');
            }
            $this->render('pages/logout', [
                'title' => 'Log out | The Underground IT Toolkit',
                'description' => 'Log out of The Underground IT Toolkit.',
                'styles' => ['login.css'],
            ]);
            return;
        }
        if (!$this->checkCsrf()) {
            return;
        }
        SecurityLog::event('logout', ['user_id' => Session::userId()]);
        Session::logout();
        $this->redirect('login.php');
    }
}
