<?php
namespace App\Core;

use PDO;

defined('UITK_APP') || exit;

/**
 * Base class for every model. A model is the only place that talks to the database.
 * Child classes (User, Progress) inherit $this->db and add their own queries.
 */
abstract class Model
{
    protected PDO $db;

    public function __construct(?PDO $db = null)
    {
        $this->db = $db ?? Database::connection();
    }
}
