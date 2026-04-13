# Email Configuration Guide

## How to Configure Email in .env File

### For Gmail Users (Recommended)

1. **Enable 2-Step Verification** on your Google account:
   - Go to: https://myaccount.google.com/security
   - Turn on "2-Step Verification"

2. **Generate an App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" as the app
   - Select "Other (Custom name)" as device
   - Enter "Lublin Tour Guide" as the name
   - Click "Generate"
   - Copy the 16-character password (no spaces)

3. **Add to .env file**:
   ```
   SMTP_SERVER=smtp.gmail.com
   SMTP_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-16-character-app-password
   ```

### For Outlook/Hotmail Users

1. **Enable 2-Factor Authentication** (if not already enabled)

2. **Create an App Password**:
   - Go to: https://account.microsoft.com/security
   - Click "Advanced security options"
   - Under "App passwords", create a new app password
   - Copy the password

3. **Add to .env file**:
   ```
   SMTP_SERVER=smtp-mail.outlook.com
   SMTP_PORT=587
   EMAIL_USER=your-email@outlook.com
   EMAIL_PASSWORD=your-app-password
   ```

### For Yahoo Mail

1. **Generate an App Password**:
   - Go to: https://login.yahoo.com/account/security
   - Enable "Generate app password"
   - Create app password for "Mail"

2. **Add to .env file**:
   ```
   SMTP_SERVER=smtp.mail.yahoo.com
   SMTP_PORT=587
   EMAIL_USER=your-email@yahoo.com
   EMAIL_PASSWORD=your-app-password
   ```

### For Other Email Providers

Check your email provider's documentation for SMTP settings:
- **SMTP_SERVER**: Your email provider's SMTP server
- **SMTP_PORT**: Usually 587 (TLS) or 465 (SSL)
- **EMAIL_USER**: Your full email address
- **EMAIL_PASSWORD**: Your email password or app-specific password

## Important Notes

⚠️ **Never commit .env file to Git** - It contains sensitive credentials!

✅ **Use App Passwords** - Don't use your main email password. Always use app-specific passwords for security.

## Testing

After configuring, restart your Flask server and try booking a hotel. Check the console for:
- `[INFO] Attempting to send email to...`
- `[SUCCESS] Email sent successfully...`

If you see errors, check the error messages for troubleshooting hints.





