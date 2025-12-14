-- Check existing users
select * from Users;

-- Insert test user if not exists
IF NOT EXISTS (SELECT 1 FROM Users WHERE Email = 'test@example.com')
BEGIN
    INSERT INTO Users (Id, Username, Email, PasswordHash, Role, XP, Level, CreatedAt)
    VALUES (NEWID(), 'testuser', 'test@example.com', 'test123', 'User', 0, 1, GETUTCDATE())
END

-- Insert admin user if not exists
IF NOT EXISTS (SELECT 1 FROM Users WHERE Email = 'admin@example.com')
BEGIN
    INSERT INTO Users (Id, Username, Email, PasswordHash, Role, XP, Level, CreatedAt)
    VALUES (NEWID(), 'admin', 'admin@example.com', 'admin123', 'Admin', 7500, 12, GETUTCDATE())
END

select * from Users;
