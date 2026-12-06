<?php
namespace App\Controllers;

use App\Core\Controller;
use App\Models\SubjectCatalog;

defined('UITK_APP') || exit;

/** Pages with fixed content: landing, home, about, terms and privacy. */
class PageController extends Controller
{
    public function landing(): void
    {
        $this->render('pages/landing', [
            'title' => 'The Underground IT Toolkit',
            'description' => 'Practical lessons for IT students on Git and GitHub, debugging, cloud tools and soft skills, with a progress tracker for each topic.',
            'styles' => ['index.css'],
        ], 'layouts/bare');
    }

    public function home(): void
    {
        $this->render('pages/home', [
            'title' => 'Home | The Underground IT Toolkit',
            'description' => 'Six starting topics: GitHub, debugging, cloud tools, soft skills, productivity, and database and UI design.',
            'styles' => ['home.css'],
            'current' => 'home',
            'cards' => SubjectCatalog::featured(),
        ]);
    }

    public function about(): void
    {
        $this->render('pages/about', [
            'title' => 'About | The Underground IT Toolkit',
            'description' => 'Who built The Underground IT Toolkit and why: practical IT lessons for students and self-taught developers, made by a team of six.',
            'styles' => ['about.css'],
            'current' => 'about',
        ]);
    }

    public function terms(): void
    {
        $this->render('pages/terms', [
            'title' => 'Terms of use | The Underground IT Toolkit',
            'description' => 'The terms for using The Underground IT Toolkit: what the site offers, accounts, acceptable use and lesson content.',
            'styles' => ['home.css', 'legal.css'],
            'current' => 'terms',
        ]);
    }

    public function privacy(): void
    {
        $this->render('pages/privacy', [
            'title' => 'Privacy policy | The Underground IT Toolkit',
            'description' => 'What The Underground IT Toolkit collects, where it is stored, which outside services receive data and how to ask for deletion.',
            'styles' => ['home.css', 'legal.css'],
            'current' => 'privacy',
        ]);
    }
}
