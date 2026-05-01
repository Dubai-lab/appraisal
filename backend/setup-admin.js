/**
 * Admin User Setup Script
 * This script directly creates or updates the admin user in the database with the correct password hash
 * 
 * Run with: node setup-admin.js
 */

const { Client } = require('pg');
const bcryptjs = require('bcryptjs');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'admin123',
  database: 'appraisal_system',
});

async function setupAdmin() {
  try {
    console.log('🔌 Connecting to database...');
    await client.connect();
    console.log('✅ Connected to database');

    // Step 1: Get admin role ID
    console.log('\n📋 Getting admin role...');
    const roleResult = await client.query("SELECT id FROM roles WHERE name = 'admin' OR name = 'ADMIN'");
    
    if (roleResult.rows.length === 0) {
      console.error('❌ Admin role not found. Please run migrations first.');
      await client.end();
      process.exit(1);
    }

    const adminRoleId = roleResult.rows[0].id;
    console.log('✅ Admin role ID:', adminRoleId);

    // Step 2: Generate bcrypt hash for password "Admin@123"
    console.log('\n🔐 Generating password hash...');
    const password = 'Admin@123';
    const hash = await bcryptjs.hash(password, 10);
    console.log('✅ Password hash generated:', hash);

    // Step 3: Check if admin user exists
    console.log('\n👤 Checking for existing admin user...');
    const existingUser = await client.query(
      "SELECT id FROM \"users\" WHERE email = $1",
      ['admin@example.com']
    );

    if (existingUser.rows.length > 0) {
      console.log('🔄 Admin user exists, updating...');
      const userId = existingUser.rows[0].id;
      
      await client.query(
        'UPDATE "users" SET "passwordHash" = $1, "updatedAt" = NOW() WHERE id = $2',
        [hash, userId]
      );
      console.log('✅ Admin user updated with new password hash');
    } else {
      console.log('➕ Creating new admin user...');
      
      await client.query(
        `INSERT INTO "users" (id, email, "passwordHash", "firstName", "lastName", "roleId", "isActive", "defaultPasswordUsed", "mustChangePassword", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
        [
          'admin@example.com',
          hash,
          'Admin',
          'User',
          adminRoleId,
          true,
          true,
          true,
        ]
      );
      console.log('✅ Admin user created');
    }

    // Step 4: Verify
    console.log('\n✔️  Verifying admin user...');
    const verifyResult = await client.query(
      'SELECT id, email, "firstName", "lastName", "roleId" FROM "users" WHERE email = $1',
      ['admin@example.com']
    );

    if (verifyResult.rows.length > 0) {
      const user = verifyResult.rows[0];
      console.log('✅ Admin user verified:');
      console.log('   Email:', user.email);
      console.log('   Name:', user.firstName, user.lastName);
      console.log('   ID:', user.id);
      console.log('   Role ID:', user.roleId);
    }

    console.log('\n✅ Setup complete!');
    console.log('\n📝 You can now login with:');
    console.log('   Email: admin@example.com');
    console.log('   Password: Admin@123');

    await client.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    await client.end();
    process.exit(1);
  }
}

setupAdmin();
