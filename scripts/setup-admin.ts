import { db } from '../server/db';
import { storage } from '../server/storage';
import bcrypt from 'bcrypt';
import { users } from '../shared/schema';
import { eq } from 'drizzle-orm';

async function hashPassword(password: string) {
  // Use bcrypt for consistent hashing with auth.ts
  return bcrypt.hash(password, 10);
}

export async function setupAdmin() {
  console.log('Checking for admin user...');

  const adminEmail = 'tpdoyle87@gmail.com';
  const adminUsername = 'admin';
  
  const maxRetries = 3;
  let retryCount = 0;

  while (retryCount < maxRetries) {
    try {
    // Check if admin user exists by email
    const [existingAdminByEmail] = await db
      .select()
      .from(users)
      .where(eq(users.email, adminEmail));

    // Check if admin user exists by username
    const [existingAdminByUsername] = await db
      .select()
      .from(users)
      .where(eq(users.username, adminUsername));

    if (existingAdminByEmail || existingAdminByUsername) {
      console.log('Admin user already exists. No action needed.');

      // If admin exists with username but not the correct email, update it
      if (existingAdminByUsername && !existingAdminByEmail) {
        console.log('Updating admin user email...');
        await db
          .update(users)
          .set({ email: adminEmail, isAdmin: true })
          .where(eq(users.username, adminUsername));
        console.log('Admin user email updated successfully.');
      }

      // If admin exists with email but not admin privileges, update it
      if (existingAdminByEmail && !existingAdminByEmail.isAdmin) {
        console.log('Updating admin privileges...');
        await db
          .update(users)
          .set({ isAdmin: true })
          .where(eq(users.email, adminEmail));
        console.log('Admin privileges updated successfully.');
      }

      // Reset admin password to make sure it works with current auth
      if (process.env.RESET_ADMIN_PASSWORD === 'true') {
        console.log('Resetting admin password...');
        const hashedPassword = await hashPassword('Tyiou*18!@#');

        if (existingAdminByEmail) {
          await db
            .update(users)
            .set({ password: hashedPassword })
            .where(eq(users.email, adminEmail));
        } else if (existingAdminByUsername) {
          await db
            .update(users)
            .set({ password: hashedPassword })
            .where(eq(users.username, adminUsername));
        }

        console.log('Admin password reset successfully.');
      }

      return;
    }

    // Create admin user if it doesn't exist
    console.log('Admin user not found. Creating admin user...');

    const hashedPassword = await hashPassword('Tyiou*18!@#');

    const adminUser = {
      username: adminUsername,
      email: adminEmail,
      password: hashedPassword,
      isAdmin: true
    };

    await storage.createUser(adminUser);

    console.log('Admin user created successfully!');

  } catch (error) {
      retryCount++;
      console.error(`Error creating admin user (attempt ${retryCount}/${maxRetries}):`, error);
      if (retryCount === maxRetries) {
        throw error;
      }
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
}

// If this file is run directly (not imported), execute the setup
if (import.meta.url === (globalThis as any).location?.href || process.argv[1] === new URL(import.meta.url).pathname) {
  setupAdmin()
    .then(() => {
      console.log('Admin setup completed');
      //Removed process.exit(0);
    })
    .catch((error) => {
      console.error('Admin setup failed:', error);
      //Removed process.exit(1);
    });
}