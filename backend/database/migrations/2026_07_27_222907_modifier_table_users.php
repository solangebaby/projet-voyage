<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    // Élargir l'enum "role"
    DB::statement("ALTER TABLE users MODIFY role ENUM('admin', 'voyageur', 'agence') DEFAULT 'voyageur'");

    // Lier un utilisateur "agence" à son agence
    Schema::table('users', function (Blueprint $table) {
        $table->foreignId('agency_id')->nullable()->constrained('agencies')->nullOnDelete();
    });
}

public function down(): void
{
    Schema::table('users', function (Blueprint $table) {
        $table->dropForeign(['agency_id']);
        $table->dropColumn('agency_id');
    });
    DB::statement("ALTER TABLE users MODIFY role ENUM('admin', 'voyageur') DEFAULT 'voyageur'");
}
};
