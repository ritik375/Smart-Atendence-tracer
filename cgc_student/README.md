# CGC Student Attendance Tracker

## Overview
A modern, fully functional web-based attendance tracking system with face detection capabilities. This application runs entirely in the browser without requiring any backend server, Python, or Node.js installation.

## Features

### 🔐 Authentication System
- **Signup**: Create a new student account with name, email, roll number, and password
- **Login**: Secure login system with credential validation
- **Session Management**: Automatic session handling using localStorage

### 📸 Face Recognition Attendance
- **Real-time Face Detection**: Uses face-api.js library for browser-based face detection
- **Webcam Integration**: Access device camera directly from the browser
- **Smart Validation**: 
  - Ensures only one face is detected
  - Prevents multiple attendance marks per day
  - Real-time face landmark detection

### 📊 Dashboard Features
- **Statistics Cards**: 
  - Total attendance days
  - Present days count
  - Attendance percentage with animated counters
- **Attendance History**: Chronological list of all attendance records
- **Month Filter**: Filter attendance records by month
- **Beautiful UI**: Modern, gradient-based design with smooth animations

## How to Use

### Step 1: Initial Setup
1. Extract the `cgc_student` folder
2. Open the folder and locate `index.html`
3. Double-click `index.html` to open in your web browser
   - Or right-click and select "Open with" → Your preferred browser (Chrome, Firefox, Edge, Safari)

### Step 2: Create an Account
1. When the page loads, you'll see the login screen
2. Click on "Sign Up" at the bottom
3. Fill in the signup form:
   - Full Name
   - Email address
   - Roll Number
   - Password (minimum 6 characters)
   - Confirm Password
4. Click "Sign Up" button
5. You'll see a success message and be redirected to login

### Step 3: Login
1. Enter your registered email and password
2. Click "Login" button
3. You'll be redirected to the dashboard

### Step 4: Mark Attendance
1. On the dashboard, click "Start Camera" button
2. Allow camera access when prompted by your browser
3. Position your face in front of the camera
4. Wait for the green box to appear around your face
5. Click "Mark Attendance" button
6. You'll see a success message if attendance is marked
7. Attendance can only be marked once per day

### Step 5: View History
1. Scroll down to see your attendance history
2. Use the month filter dropdown to filter by specific months
3. Each record shows the date, time, and status

### Step 6: Logout
1. Click the "Logout" button in the top-right corner
2. You'll be redirected back to the login page

## Browser Compatibility

### ✅ Recommended Browsers
- Google Chrome (version 90+)
- Microsoft Edge (version 90+)
- Firefox (version 88+)
- Safari (version 14+)

### 📱 Mobile Support
The application is responsive and works on mobile devices with front-facing cameras.

## Technical Details

### Technologies Used
- **HTML5**: Structure and semantic markup
- **CSS3**: Modern styling with gradients, animations, and transitions
- **JavaScript (ES6+)**: Application logic and interactivity
- **face-api.js**: Machine learning-based face detection library
- **localStorage**: Client-side data persistence

### File Structure
```
cgc_student/
├── index.html          # Login/Signup page
├── dashboard.html      # Main dashboard with attendance features
├── styles.css          # All styling and animations
├── auth.js            # Authentication logic
├── dashboard.js       # Dashboard functionality and face detection
└── README.md          # This file
```

### Data Storage
All data is stored in the browser's localStorage:
- **users**: Array of registered user accounts
- **currentUser**: Currently logged-in user session
- **attendanceRecords**: All attendance records for all users

## Important Notes

### Camera Permissions
- The browser will ask for camera permission when you click "Start Camera"
- You must allow camera access for face detection to work
- Camera access is only used within this application
- No images or video are stored or transmitted

### Data Privacy
- All data is stored locally in your browser
- No data is sent to any external server
- Clearing browser data will delete all records
- Each browser has its own separate data storage

### Limitations
- Data is browser-specific (Chrome data won't appear in Firefox)
- No data backup (clearing browser cache will delete everything)
- One attendance record per day per user
- Requires modern browser with camera access

## Troubleshooting

### Camera Not Working
- **Check Permissions**: Ensure you've allowed camera access in browser settings
- **Check Hardware**: Verify your camera is working in other applications
- **Try Another Browser**: Some browsers have better camera support
- **HTTPS**: If accessing from a server, ensure HTTPS is enabled

### Face Not Detected
- **Lighting**: Ensure you're in a well-lit environment
- **Position**: Face the camera directly
- **Distance**: Maintain proper distance from the camera
- **Single Face**: Ensure only one person is in the frame

### Models Not Loading
- **Internet Connection**: Face-api.js models load from CDN, ensure internet connectivity
- **Firewall**: Check if any firewall is blocking CDN access
- **Refresh**: Try refreshing the page

### Data Lost
- **Browser Cache**: Avoid clearing browser cache/localStorage
- **Private Mode**: Don't use incognito/private browsing mode
- **Different Browser**: Data is browser-specific, use the same browser

## Features Explained

### Animated Statistics
The dashboard shows three animated stat cards:
1. **Total Days**: Total number of attendance records
2. **Present Days**: Number of days marked present
3. **Attendance %**: Percentage calculation with smooth animation

### Face Detection Visualization
When the camera is active:
- Green box appears around detected faces
- Facial landmarks are highlighted with green dots
- Current emotion/expression is displayed
- Detection status updates in real-time

### Security Features
- Passwords are validated (minimum 6 characters)
- Email format validation
- Duplicate email prevention
- Session-based authentication
- Auto-redirect for unauthorized access

## Future Enhancements (Not Included)
This is a client-side only application. For production use, consider:
- Backend server for data persistence
- Database integration
- User profile pictures
- Export attendance reports (PDF/Excel)
- Email notifications
- Admin panel for teachers
- Face recognition (not just detection)
- Multi-factor authentication

## Credits
- **face-api.js**: Face detection library by Vincent Mühler
- **Icons**: Custom SVG icons
- **Fonts**: System fonts (Segoe UI)

## License
This is an educational project for demonstration purposes.

## Support
For issues or questions:
1. Check the troubleshooting section above
2. Ensure you're using a supported browser
3. Verify camera permissions are granted
4. Check browser console for error messages

---

**Made for CGC Students** | Version 1.0 | 2026
