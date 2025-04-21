import { db } from '../server/db';
import { storage } from '../server/storage';
import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';
import { users } from '../shared/schema';
import { eq } from 'drizzle-orm';

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function setupAdmin() {
  console.log('Checking for admin user...');
  
  const adminEmail = 'tpdoyle87@gmail.com';
  const adminUsername = 'admin';
  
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
    console.error('Error creating admin user:', error);
    throw error;
  }
}

// If this file is run directly (not imported), execute the setup
if (import.meta.url === (globalThis as any).location?.href || process.argv[1] === new URL(import.meta.url).pathname) {
  setupAdmin()
    .then(() => {
      console.log('Admin setup completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Admin setup failed:', error);
      process.exit(1);
    });
}