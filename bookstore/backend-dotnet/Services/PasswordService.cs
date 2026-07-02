namespace BookstoreAPI.NET.Services
{
    public class PasswordService
    {
        public string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password);
        }

        public bool VerifyPassword(string password, string hashedPassword)
        {
            try
            {
                // BCrypt.Net can verify both $2a$ and $2b$ formats
                // Convert $2b$ to $2a$ if needed for compatibility
                var hash = hashedPassword;
                if (hash.StartsWith("$2b$"))
                {
                    hash = "$2a$" + hash.Substring(4);
                }
                return BCrypt.Net.BCrypt.Verify(password, hash);
            }
            catch
            {
                return false;
            }
        }
    }
}
