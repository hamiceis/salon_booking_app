import crypto from "crypto";

/**
 * Hashes a password using PBKDF2 with SHA-256
 * @param password - The plain text password to hash
 * @returns Promise that resolves to the hashed password
 */
export const hashPassword = async (password: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Generate a random salt
    const salt = crypto.randomBytes(16).toString("hex");

    // Hash the password using PBKDF2
    crypto.pbkdf2(password, salt, 100000, 64, "sha256", (err, derivedKey) => {
      if (err) reject(err);
      // Combine salt and hash for storage
      resolve(salt + ":" + derivedKey.toString("hex"));
    });
  });
};

/**
 * Compares a plain text password with a hashed password
 * @param password - The plain text password to verify
 * @param hashedPassword - The hashed password to compare against
 * @returns Promise that resolves to true if passwords match, false otherwise
 */
export const comparePassword = async (
  password: string,
  hashedPassword: string
): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    // Extract salt and hash from stored password
    const [salt, hash] = hashedPassword.split(":");

    // Hash the provided password with the same salt
    crypto.pbkdf2(password, salt, 100000, 64, "sha256", (err, derivedKey) => {
      if (err) reject(err);
      // Compare the hashes
      resolve(hash === derivedKey.toString("hex"));
    });
  });
};
