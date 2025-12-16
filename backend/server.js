const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const mysql = require('mysql2');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const archiver = require('archiver');
require('dotenv').config();

// Import email templates (assuming these files exist in a 'templates' directory)
const facultyThankYouTemplate = require('./templates/facultyThankYouTemplate');
const studentThankYouTemplate = require('./templates/studentThankYouTemplate');
const studentAssignmentTemplate = require('./templates/studentAssignmentTemplate');
const facultyAssignmentTemplate = require('./templates/facultyAssignmentTemplate');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/resume', express.static('resume'));

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || '3308',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'internship'
});

db.connect(err => {
    if (err) throw err;
    console.log("✅ Connected to MySQL");
});

// ✅ Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: true, // use TLS
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

// Verify SMTP configuration at startup
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ SMTP verification failed:', error.message);
    } else {
        console.log('✅ SMTP server is ready to take our messages');
    }
});

// ✅ Function to send thank you email to faculty (UPDATED)
const sendFacultyThankYouEmail = async (facultyEmail, facultyName) => {
    const mailOptions = {
        from: process.env.SMTP_USER,
        to: facultyEmail,
        subject: 'Thank You for Registering - Summer Internship Program',
        html: facultyThankYouTemplate(facultyName)
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Thank you email sent to ${facultyEmail}`);
        return { success: true };
    } catch (error) {
        console.error('❌ Failed to send thank you email:', error.message);
        return { success: false, error: error.message };
    }
};

// ✅ Helper: Send OTP email to student
const sendStudentOtpEmail = async (studentEmail, code) => {
    const studentOtpTemplate = require('./templates/studentOtpTemplate');
    const mailOptions = {
        from: 'bhatraaghu6@gmail.com',
        to: studentEmail,
        subject: 'Your OTP for Password Reset',
        html: studentOtpTemplate(code)
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP email sent to ${studentEmail}`);
        return { success: true };
    } catch (error) {
        console.error('❌ Failed to send OTP email:', error.message);
        return { success: false, error: error.message };
    }
};

// ✅ Helper: Send OTP email to faculty (dynamic heading/subject)
const sendFacultyOtpEmail = async (facultyEmail, code, heading = 'Password Reset Verification', subject = 'Your OTP for Password Reset') => {
    const facultyOtpTemplate = require('./templates/facultyOtpTemplate');
    const mailOptions = {
        from: 'bhatraaghu6@gmail.com',
        to: facultyEmail,
        subject,
        html: facultyOtpTemplate(code, heading)
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP email sent to faculty ${facultyEmail}`);
        return { success: true };
    } catch (error) {
        console.error('❌ Failed to send faculty OTP email:', error.message);
        return { success: false, error: error.message };
    }
};

// ✅ Function to send thank you email to students (UPDATED)
const sendStudentThankYouEmail = async (studentEmail, studentName) => {
    const mailOptions = {
        from: 'bhatraaghu6@gmail.com',
        to: studentEmail,
        subject: 'Application Received - Summer Internship Program',
        html: studentThankYouTemplate(studentName)
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Student thank you email sent to ${studentEmail}`);
        return { success: true };
    } catch (error) {
        console.error('❌ Failed to send student thank you email:', error.message);
        return { success: false, error: error.message };
    }
};

// ✅ Multer config: name + email (before @) + timestamp
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = './resume';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const name = req.body.name?.replace(/\s+/g, '') || 'user';
        const email = req.body.email?.split('@')[0]?.replace(/[^a-zA-Z0-9]/g, '') || 'email';
        const timestamp = Date.now();
        const ext = path.extname(file.originalname);
        cb(null, `${name}_${email}_${timestamp}${ext}`);
    }
});
const upload = multer({ storage });

// Helper function to delete resume files
const deleteStudentResume = (filename) => {
    const filePath = path.join(__dirname, 'resume', filename);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
};

// ADMIN LOGIN
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM control WHERE email = ?', [email], async (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (result.length === 0) return res.status(401).json({ error: "Invalid credentials" });
        const user = result[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });
        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ message: "Login successful", token });
    });
});

// GET ALL FACULTY
app.get('/api/faculty', (req, res) => {
    db.query('SELECT * FROM faculty', (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// Excel preview before saving
const uploadExcel = multer(); // Memory storage
app.post('/api/preview-seniority', uploadExcel.single('file'), (req, res) => {
    try {
        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
        db.query('SELECT name FROM faculty', (err, facultyResults) => {
            if (err) return res.status(500).send("Database error");
            const facultyMap = new Map();
            facultyResults.forEach(f => {
                facultyMap.set(f.name.toLowerCase(), f.name); // Map lowercase -> actual name
            });
            const matched = [];
            const unmatched = [];
            let seniority = 1;
            sheet.forEach(row => {
                const rawName = row.name || row.Name || "";
                const name = rawName.trim().toLowerCase();
                if (facultyMap.has(name)) {
                    matched.push({
                        originalName: facultyMap.get(name),
                        newSeniority: seniority++
                    });
                } else {
                    unmatched.push(rawName);
                }
            });
            return res.json({ matched, unmatched });
        });
    } catch (err) {
        console.error('Excel preview error:', err.message);
        res.status(500).send('Failed to preview Excel file');
    }
});

// Confirm and save seniority updates
app.post('/api/confirm-seniority', (req, res) => {
    const updates = req.body.updates;
    if (!Array.isArray(updates) || updates.length === 0) {
        return res.status(400).send("Invalid data format");
    }
    let updated = [];
    let failed = [];
    const updateOne = (index = 0) => {
        if (index >= updates.length) {
            return res.json({ updated, failed });
        }
        const { name, seniority } = updates[index];
        db.query(
            'UPDATE faculty SET seniority = ? WHERE LOWER(name) = ?',
            [seniority, name.toLowerCase()],
            (err, result) => {
                if (err || result.affectedRows === 0) {
                    failed.push(name);
                } else {
                    updated.push(name);
                }
                updateOne(index + 1);
            }
        );
    };
    updateOne();
});

app.post('/facregister', async (req, res) => {
    const { email, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    db.query('INSERT INTO fac (email, password) VALUES (?, ?)', [email, hash], (err) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Email already registered' });
            }
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'Faculty registered successfully' });
    });
});

// FACULTY LOGIN
app.post('/faclogin', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM fac WHERE email = ?', [email], async (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (result.length === 0) return res.status(401).json({ error: "Invalid credentials" });
        const user = result[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });
        const token = jwt.sign({ id: user.id, email: user.email }, 'facSecretKey', { expiresIn: '1h' });
        res.json({ message: "Login successful", token });
    });
});

// In-memory store for pending faculty registrations: { [email]: { code, expiresAt, hash } }
const pendingFacRegStore = new Map();

// Start faculty registration: send OTP if email not already registered
app.post('/fac/register-start', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    db.query('SELECT id FROM fac WHERE email = ?', [email], async (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (result.length > 0) return res.status(409).json({ error: 'Email already registered' });

        try {
            const hash = await bcrypt.hash(password, 10);
            const code = generateOtp();
            const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
            pendingFacRegStore.set(email, { code, expiresAt, hash });
            const sendRes = await sendFacultyOtpEmail(email, code, 'Verification', 'Your Verification Code');
            if (!sendRes.success) {
                return res.status(500).json({ error: 'Failed to send verification code', details: sendRes.error });
            }
            return res.json({ message: 'Verification code sent to your email' });
        } catch (e) {
            return res.status(500).json({ error: 'Failed to start registration' });
        }
    });
});

// Verify faculty registration OTP and finalize account creation
app.post('/fac/register-verify', (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

    const entry = pendingFacRegStore.get(email);
    if (!entry) return res.status(400).json({ error: 'No pending registration for this email' });
    const { code, expiresAt, hash } = entry;
    if (Date.now() > expiresAt) {
        pendingFacRegStore.delete(email);
        return res.status(400).json({ error: 'Verification code expired. Please restart registration.' });
    }
    if (otp !== code) return res.status(400).json({ error: 'Invalid verification code' });

    db.query('INSERT INTO fac (email, password) VALUES (?, ?)', [email, hash], (err) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                pendingFacRegStore.delete(email);
                return res.status(409).json({ error: 'Email already registered' });
            }
            return res.status(500).json({ error: 'Database error' });
        }
        pendingFacRegStore.delete(email);
        return res.json({ message: 'Faculty registered successfully' });
    });
});

// ✅ POST route to insert faculty (UPDATED with email functionality)
app.post('/api/faculty', async (req, res) => {
    const { name, email, phone, seniority, domains } = req.body;
    const insertFaculty = `INSERT INTO faculty (name, email, phone, seniority, domains_json) VALUES (?, ?, ?, ?, ?)`;
    db.query(insertFaculty, [name, email, phone, seniority || null, JSON.stringify(domains)], async (err, result) => {
        if (err) {
            console.error('Error inserting faculty:', err);
            return res.status(500).send('Database error');
        }

        // ✅ Send thank you email after successful registration
        try {
            const emailResult = await sendFacultyThankYouEmail(email, name);
            if (emailResult.success) {
                console.log(`✅ Thank you email sent to ${name} (${email})`);
                res.json({
                    message: 'Faculty data inserted successfully',
                    emailSent: true
                });
            } else {
                console.warn(`⚠️ Faculty registered but email failed: ${emailResult.error}`);
                res.json({
                    message: 'Faculty data inserted successfully, but email notification failed',
                    emailSent: false,
                    emailError: emailResult.error
                });
            }
        } catch (emailError) {
            console.error('Email sending error:', emailError.message);
            res.json({
                message: 'Faculty data inserted successfully, but email notification failed',
                emailSent: false,
                emailError: emailError.message
            });
        }
    });
});

// STUDENT REGISTER
app.post('/studregister', async (req, res) => {
    const { email, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    db.query('INSERT INTO student (email, password) VALUES (?, ?)', [email, hash], (err) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'Email already registered' });
            }
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ message: 'Student registered successfully' });
    });
});

// STUDENT LOGIN
app.post('/studlogin', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM student WHERE email = ?', [email], async (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (result.length === 0) return res.status(401).json({ error: "Invalid credentials" });
        const student = result[0];
        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });
        const token = jwt.sign({ id: student.id, email: student.email }, 'studentSecretKey', { expiresIn: '1h' });
        res.json({ message: "Login successful", token });
    });
});

// ==================== STUDENT PASSWORD RESET (OTP) ====================
// In-memory OTP store: { [email]: { code, expiresAt } }
const studentOtpStore = new Map();

// Helper to generate 6-digit OTP
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// Send OTP to student's email if registered
app.post('/stud/send-otp', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    db.query('SELECT id, email FROM student WHERE email = ?', [email], async (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (result.length === 0) return res.status(404).json({ error: 'Email not registered' });

        const code = generateOtp();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
        studentOtpStore.set(email, { code, expiresAt });
        const resultSend = await sendStudentOtpEmail(email, code);
        if (!resultSend.success) {
            return res.status(500).json({ error: 'Failed to send OTP email', details: resultSend.error });
        }
        return res.json({ message: 'OTP sent to your email' });
    });
});

// Verify OTP and reset password
// Step 2: verify OTP and return a short-lived reset token
app.post('/stud/verify-otp', (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

    const entry = studentOtpStore.get(email);
    if (!entry) return res.status(400).json({ error: 'No OTP requested for this email' });
    const { code, expiresAt } = entry;
    if (Date.now() > expiresAt) {
        studentOtpStore.delete(email);
        return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }
    if (otp !== code) return res.status(400).json({ error: 'Invalid OTP' });

    // Issue short-lived reset token (10 minutes)
    const resetToken = jwt.sign({ email }, 'studResetSecret', { expiresIn: '10m' });
    return res.json({ message: 'OTP verified', resetToken });
});

// Step 3: reset password using reset token (preferred). Backward compatibility: email+otp still works.
app.post('/stud/reset-password', async (req, res) => {
    const { resetToken, newPassword, email, otp } = req.body;
    let targetEmail = email;

    try {
        if (resetToken) {
            const payload = jwt.verify(resetToken, 'studResetSecret');
            targetEmail = payload.email;
        } else {
            // fallback legacy: email+otp
            if (!email || !otp) {
                return res.status(400).json({ error: 'resetToken or (email and otp) are required' });
            }
            const entry = studentOtpStore.get(email);
            if (!entry) return res.status(400).json({ error: 'No OTP requested for this email' });
            const { code, expiresAt } = entry;
            if (Date.now() > expiresAt) {
                studentOtpStore.delete(email);
                return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
            }
            if (otp !== code) return res.status(400).json({ error: 'Invalid OTP' });
        }

        if (!newPassword) return res.status(400).json({ error: 'newPassword is required' });
        const hash = await bcrypt.hash(newPassword, 10);
        db.query('UPDATE student SET password = ? WHERE email = ?', [hash, targetEmail], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (result.affectedRows === 0) return res.status(404).json({ error: 'Student not found' });
            studentOtpStore.delete(targetEmail);
            res.json({ message: 'Password updated successfully' });
        });
    } catch (e) {
        console.error('Password reset error:', e.message);
        return res.status(400).json({ error: 'Invalid or expired reset token' });
    }
});

// ==================== FACULTY PASSWORD RESET (OTP) ====================
// In-memory OTP store for faculty: { [email]: { code, expiresAt } }
const facultyOtpStore = new Map();

// Send OTP to faculty's email if registered
app.post('/fac/send-otp', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    db.query('SELECT id, email FROM fac WHERE email = ?', [email], async (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (result.length === 0) return res.status(404).json({ error: 'Email not registered' });

        const code = generateOtp();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
        facultyOtpStore.set(email, { code, expiresAt });
        const resultSend = await sendFacultyOtpEmail(email, code);
        if (!resultSend.success) {
            return res.status(500).json({ error: 'Failed to send OTP email', details: resultSend.error });
        }
        return res.json({ message: 'OTP sent to your email' });
    });
});

// Verify OTP and return short-lived reset token
app.post('/fac/verify-otp', (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

    const entry = facultyOtpStore.get(email);
    if (!entry) return res.status(400).json({ error: 'No OTP requested for this email' });
    const { code, expiresAt } = entry;
    if (Date.now() > expiresAt) {
        facultyOtpStore.delete(email);
        return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }
    if (otp !== code) return res.status(400).json({ error: 'Invalid OTP' });

    const resetToken = jwt.sign({ email }, 'facResetSecret', { expiresIn: '10m' });
    return res.json({ message: 'OTP verified', resetToken });
});

// Reset password using reset token
app.post('/fac/reset-password', async (req, res) => {
    const { resetToken, newPassword, email, otp } = req.body;
    let targetEmail = email;

    try {
        if (resetToken) {
            const payload = jwt.verify(resetToken, 'facResetSecret');
            targetEmail = payload.email;
        } else {
            if (!email || !otp) {
                return res.status(400).json({ error: 'resetToken or (email and otp) are required' });
            }
            const entry = facultyOtpStore.get(email);
            if (!entry) return res.status(400).json({ error: 'No OTP requested for this email' });
            const { code, expiresAt } = entry;
            if (Date.now() > expiresAt) {
                facultyOtpStore.delete(email);
                return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
            }
            if (otp !== code) return res.status(400).json({ error: 'Invalid OTP' });
        }

        if (!newPassword) return res.status(400).json({ error: 'newPassword is required' });
        const hash = await bcrypt.hash(newPassword, 10);
        db.query('UPDATE fac SET password = ? WHERE email = ?', [hash, targetEmail], (err, result) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            if (result.affectedRows === 0) return res.status(404).json({ error: 'Faculty not found' });
            facultyOtpStore.delete(targetEmail);
            res.json({ message: 'Password updated successfully' });
        });
    } catch (e) {
        console.error('Faculty password reset error:', e.message);
        return res.status(400).json({ error: 'Invalid or expired reset token' });
    }
});

// ✅ UPDATED: Handle student form submission with email functionality
app.post('/api/student', upload.single('resume'), async (req, res) => {
    const { name, institution, email, cgpa, domain } = req.body;
    const resume = req.file ? req.file.filename : null;

    // Check if student with this email already exists
    db.query('SELECT COUNT(*) AS count FROM stud WHERE email = ?', [email], async (err, result) => {
        if (err) {
            console.error('Error checking existing student:', err);
            return res.status(500).send('Database error during student check');
        }
        if (result[0].count > 0) {
            return res.status(409).json({ error: 'Student with this email has already submitted.' });
        }

        const sql = `INSERT INTO stud (name, institution, email, cgpa, domain, resume) VALUES (?, ?, ?, ?, ?, ?)`;
        db.query(sql, [name, institution, email, cgpa, domain, resume], async (err, result) => {
            if (err) {
                console.error('Error inserting student:', err);
                return res.status(500).send('Database error during student registration');
            }
            // ✅ Send thank you email after successful registration
            try {
                const emailResult = await sendStudentThankYouEmail(email, name);
                if (emailResult.success) {
                    console.log(`✅ Student thank you email sent to ${name} (${email})`);
                    res.json({
                        message: 'Student registered successfully',
                        emailSent: true
                    });
                } else {
                    console.warn(`⚠️ Student registered but email failed: ${emailResult.error}`);
                    res.json({
                        message: 'Student registered successfully, but email notification failed',
                        emailSent: false,
                        emailError: emailResult.error
                    });
                }
            } catch (emailError) {
                console.error('Email sending error:', emailError.message);
                res.json({
                    message: 'Student registered successfully, but email notification failed',
                    emailSent: false,
                    emailError: emailError.message
                });
            }
        });
    });
});

// GET available domains
app.get('/api/domains', (req, res) => {
    const sql = `SELECT domains_json FROM faculty`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        const domainSet = new Set();
        results.forEach(row => {
            try {
                const parsed = typeof row.domains_json === 'string'
                    ? JSON.parse(row.domains_json)
                    : row.domains_json;
                if (Array.isArray(parsed)) {
                    parsed.forEach(d => {
                        if (d.domain) domainSet.add(d.domain);
                    });
                }
            } catch (error) {
                console.error('JSON parse error:', error.message);
            }
        });
        res.json(Array.from(domainSet));
    });
});

// GET form state (generic for form_state table)
app.get('/api/formstate/:formName', (req, res) => {
    const { formName } = req.params;
    db.query('SELECT is_disabled FROM form_state WHERE form_name = ?', [formName], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.length === 0) return res.status(404).json({ error: 'Form not found' });
        res.json({ is_disabled: result[0].is_disabled });
    });
});

// POST update form state (generic for form_state table)
app.post('/api/formstate/:formName', (req, res) => {
    const { formName } = req.params;
    const { is_disabled } = req.body;
    db.query('UPDATE form_state SET is_disabled = ? WHERE form_name = ?', [is_disabled, formName], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// GET form status for student form (from student_status table)
app.get('/api/form/status', (req, res) => {
    db.query('SELECT form_enabled FROM student_status WHERE id = 1', (err, result) => {
        if (err) {
            console.error('Error fetching form status:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        if (result.length === 0) {
            return res.json({ enabled: true }); // Default to enabled if no entry
        }
        res.json({ enabled: result[0].form_enabled === 1 });
    });
});

// POST update form status (for student_status table)
app.post('/api/form/status', (req, res) => {
    const { enabled } = req.body;
    db.query('UPDATE student_status SET form_enabled = ? WHERE id = 1', [enabled ? 1 : 0], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: `Form is now ${enabled ? 'enabled' : 'disabled'}` });
    });
});


// ASSIGN STUDENTS TO FACULTY
app.post('/api/assign-students', (req, res) => {
    db.query("SELECT * FROM stud WHERE assigned_to IS NULL ORDER BY cgpa DESC, id ASC", (err, students) => {
        if (err) return res.status(500).json({ error: 'Error fetching students' });
        if (students.length === 0) return res.json({ message: 'No unassigned students' });

        db.query("SELECT id, name, email, phone, seniority, domains_json FROM faculty WHERE seniority IS NOT NULL ORDER BY seniority ASC", (err, facultyList) => {
            if (err) return res.status(500).json({ error: 'Error fetching faculty' });

            const domainFacultyMap = {};
            const facultyDetailsMap = {};

            facultyList.forEach(fac => {
                facultyDetailsMap[fac.id] = {
                    name: fac.name,
                    email: fac.email,
                    phone: fac.phone
                };

                let domains = [];
                try {
                    domains = typeof fac.domains_json === 'string'
                        ? JSON.parse(fac.domains_json)
                        : fac.domains_json;
                } catch (e) {
                    console.error("❌ Failed to parse domains_json for", fac.name, e.message);
                    return;
                }

                domains.forEach(d => {
                    const key = d.domain?.trim().toLowerCase();
                    if (!key) return;
                    if (!domainFacultyMap[key]) domainFacultyMap[key] = [];
                    domainFacultyMap[key].push({
                        id: fac.id,
                        name: fac.name,
                        email: fac.email,
                        phone: fac.phone,
                        seniority: fac.seniority,
                        capacity: d.students === 'unlimited' ? Infinity : parseInt(d.students),
                        assigned: 0,
                        domain: d.domain
                    });
                });
            });

            // Sort faculty by seniority
            for (let domain in domainFacultyMap) {
                domainFacultyMap[domain].sort((a, b) => a.seniority - b.seniority);
            }

            const assignments = [];
            const facultyAssignments = {};

            students.forEach(student => {
                const domain = student.domain?.trim().toLowerCase();
                if (!domainFacultyMap[domain]) {
                    console.log(`❌ No faculty found for domain: ${domain}`);
                    return;
                }

                let facultyQueue = domainFacultyMap[domain];
                let assigned = false;

                for (let i = 0; i < facultyQueue.length; i++) {
                    const fac = facultyQueue[i];
                    if (fac.assigned < fac.capacity) {
                        assignments.push({ studentId: student.id, facultyId: fac.id });
                        if (!facultyAssignments[fac.id]) {
                            facultyAssignments[fac.id] = {
                                faculty: fac,
                                students: [],
                                domain: fac.domain
                            };
                        }
                        facultyAssignments[fac.id].students.push(student);
                        fac.assigned += 1;
                        const moved = facultyQueue.splice(i, 1)[0];
                        facultyQueue.push(moved);
                        assigned = true;
                        break;
                    }
                }

                if (!assigned) {
                    console.log(`❌ No available faculty for ${student.name} in ${student.domain}`);
                }
            });

            const updateNext = (i = 0) => {
                if (i >= assignments.length) {
                    sendAssignmentEmails(facultyAssignments, assignments, students, facultyDetailsMap);
                    return res.json({ message: 'Assignment complete', totalAssigned: assignments.length });
                }
                const { studentId, facultyId } = assignments[i];
                db.query("UPDATE stud SET assigned_to = ? WHERE id = ?", [facultyId, studentId], err => {
                    if (err) console.error("❌ Failed DB update:", err.message);
                    updateNext(i + 1);
                });
            };
            updateNext();
        });
    });
});

// Send Emails to Students and Faculty
const sendAssignmentEmails = async (facultyAssignments, assignments, allStudents, facultyDetailsMap) => {
    try {
        for (const assignment of assignments) {
            const student = allStudents.find(s => s.id === assignment.studentId);
            const facultyDetails = facultyDetailsMap[assignment.facultyId];
            if (student && facultyDetails) {
                const facultyInfo = {
                    name: facultyDetails.name,
                    email: facultyDetails.email,
                    phone: facultyDetails.phone,
                    domain: student.domain
                };
                await sendStudentAssignmentEmail(student.email, student.name, facultyInfo);
            }
        }
        for (const facultyId in facultyAssignments) {
            const { faculty, students, domain } = facultyAssignments[facultyId];
            try {
                const zipBuffer = await createResumeZip(students, domain);
                await sendFacultyAssignmentEmail(faculty.email, faculty.name, students, domain, zipBuffer);
            } catch (zipError) {
                console.error(`❌ Failed to create ZIP for ${faculty.name}:`, zipError.message);
                await sendFacultyAssignmentEmail(faculty.email, faculty.name, students, domain, null);
            }
        }
        console.log("✅ All assignment emails sent successfully");
    } catch (error) {
        console.error("❌ Error sending assignment emails:", error.message);
    }
};

// ✅ UPDATED: Send Student Assignment Email using template
const sendStudentAssignmentEmail = async (studentEmail, studentName, facultyInfo) => {
    const mailOptions = {
        from: 'bhatraaghu6@gmail.com',
        to: studentEmail,
        subject: 'Faculty Assignment Notification',
        html: studentAssignmentTemplate(studentName, facultyInfo)
    };
    await transporter.sendMail(mailOptions);
};

// ✅ UPDATED: Send Faculty Assignment Email using template
const sendFacultyAssignmentEmail = async (facultyEmail, facultyName, students, domain, zipBuffer) => {
    // ✅ Only attach ZIP if it exists and has content
    const attachments = (zipBuffer && zipBuffer.length > 0) ? [{
        filename: `${domain.replace(/\s+/g, '_')}_Students_Resumes.zip`,
        content: zipBuffer,
        contentType: 'application/zip'
    }] : [];
    const mailOptions = {
        from: 'bhatraaghu6@gmail.com',
        to: facultyEmail,
        subject: `Student Assignment - ${domain} Domain - Summer Internship Program`,
        html: facultyAssignmentTemplate(facultyName, students, domain, attachments.length > 0),
        attachments
    };
    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Assignment email sent to faculty ${facultyEmail} ${attachments.length > 0 ? 'with ZIP attachment' : 'without attachment'}`);
        return { success: true };
    } catch (error) {
        console.error(`❌ Failed to send assignment email to faculty ${facultyEmail}:`, error.message);
        return { success: false, error: error.message };
    }
};

// ✅ Function to create ZIP of student resumes
const createResumeZip = (students, domain) => {
    return new Promise((resolve, reject) => {
        const archive = archiver('zip', { zlib: { level: 9 } });
        const chunks = [];
        archive.on('data', chunk => chunks.push(chunk));
        archive.on('warning', err => {
            if (err.code !== 'ENOENT') console.warn('Archive warning:', err);
        });
        archive.on('error', err => {
            console.error('❌ Archive error:', err);
            reject(err);
        });
        archive.on('end', () => {
            const zipBuffer = Buffer.concat(chunks);
            console.log(`📦 ZIP created for ${domain}: ${zipBuffer.length} bytes`);
            resolve(zipBuffer);
        });

        console.log(`📁 Creating ZIP for domain: ${domain}`);
        let addedCount = 0;
        students.forEach(student => {
            const fileName = student.resume;
            if (fileName) {
                const filePath = path.join(__dirname, 'resume', fileName);
                if (fs.existsSync(filePath)) {
                    console.log(`✅ Adding to ZIP: ${fileName}`);
                    const cleanFileName = `${student.name.replace(/\s+/g, '_')}_${student.email.split('@')[0]}.pdf`;
                    archive.file(filePath, { name: cleanFileName });
                    addedCount++;
                } else {
                    console.warn(`⚠️ Resume file not found: ${filePath}`);
                }
            } else {
                console.warn(`⚠️ No resume filename for student: ${student.name}`);
            }
        });

        if (addedCount === 0) {
            console.warn(`⚠️ No resumes were added to the ZIP for domain: ${domain}`);
            resolve(null);
        } else {
            console.log(`📦 Finalizing ZIP with ${addedCount} files for domain: ${domain}`);
            archive.finalize();
        }
    });
};

// ==================== DELETE Single Faculty ====================
app.delete('/api/faculty/:id', (req, res) => {
    const { id } = req.params;
    const query = `DELETE FROM faculty WHERE id = ?`;
    db.query(query, [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Delete failed' });
        res.json({ message: 'Faculty deleted successfully' });
    });
});

// ==================== BULK DELETE Faculty ====================
app.post('/api/faculty/bulk-delete', (req, res) => {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'Invalid ID list' });
    }
    const query = `DELETE FROM faculty WHERE id IN (${ids.map(() => '?').join(',')})`;
    db.query(query, ids, (err, result) => {
        if (err) return res.status(500).json({ error: 'Bulk delete failed' });
        res.json({ message: 'Bulk delete successful' });
    });
});

// ==================== RESET Faculty IDs Sequentially ====================
app.post('/api/faculty/reset-ids', (req, res) => {
    db.query('SET @count = 0', (err) => {
        if (err) return res.status(500).json({ error: 'Failed to reset counter' });
        db.query('UPDATE faculty SET id = (@count := @count + 1)', (err2) => {
            if (err2) return res.status(500).json({ error: 'Failed to update IDs' });
            db.query('ALTER TABLE faculty AUTO_INCREMENT = 1', (err3) => {
                if (err3) return res.status(500).json({ error: 'Failed to reset AUTO_INCREMENT' });
                res.json({ message: 'Faculty IDs reset successfully' });
            });
        });
    });
});

// ==================== GET ALL STUDENTS (with faculty assignment) ====================
app.get('/api/students', (req, res) => {
    const query = `
        SELECT s.*, f.name AS assigned_to_name
        FROM stud s
        LEFT JOIN faculty f ON s.assigned_to = f.id
    `;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch students' });
        res.json(results);
    });
});

// ✅ DELETE single student by ID
app.delete('/api/student/:id', (req, res) => {
    const { id } = req.params;
    db.query('SELECT resume FROM stud WHERE id = ?', [id], (err, result) => {
        if (err || result.length === 0) return res.status(404).json({ error: 'Student not found' });
        const resume = result[0].resume;
        db.query('DELETE FROM stud WHERE id = ?', [id], (err2) => {
            if (err2) return res.status(500).json({ error: 'Failed to delete student' });
            if (resume) deleteStudentResume(resume);
            // Reset IDs
            db.query('SET @count = 0', () => {
                db.query('UPDATE stud SET id = (@count := @count + 1)', () => {
                    db.query('ALTER TABLE stud AUTO_INCREMENT = 1', () => {
                        res.json({ message: 'Student deleted and IDs reset' });
                    });
                });
            });
        });
    });
});

// ✅ BULK DELETE students
app.post('/api/student/bulk-delete', (req, res) => {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: 'Invalid ID list' });
    }
    // Fetch resumes for deletion
    const selectQuery = `SELECT resume FROM stud WHERE id IN (${ids.map(() => '?').join(',')})`;
    db.query(selectQuery, ids, (err, results) => {
        if (err) return res.status(500).json({ error: 'Failed to get resumes' });
        const resumes = results.map(r => r.resume).filter(Boolean);
        resumes.forEach(deleteStudentResume);
        // Delete students
        const deleteQuery = `DELETE FROM stud WHERE id IN (${ids.map(() => '?').join(',')})`;
        db.query(deleteQuery, ids, (err2) => {
            if (err2) return res.status(500).json({ error: 'Bulk delete failed' });
            // Reset IDs
            db.query('SET @count = 0', () => {
                db.query('UPDATE stud SET id = (@count := @count + 1)', () => {
                    db.query('ALTER TABLE stud AUTO_INCREMENT = 1', () => {
                        res.json({ message: 'Bulk deletion successful and IDs reset' });
                    });
                });
            });
        });
    });
});

// ✅ Get faculty form data by email
app.get('/api/faculty/:email', (req, res) => {
    const { email } = req.params;
    const sql = 'SELECT name, email, phone, domains_json FROM faculty WHERE email = ?';
    db.query(sql, [email], (err, results) => {
        if (err) {
            console.error('SQL Error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Faculty not found' });
        }
        const faculty = results[0];
        let domains = [];
        try {
            if (faculty.domains_json) {
                domains = typeof faculty.domains_json === 'string'
                    ? JSON.parse(faculty.domains_json)
                    : faculty.domains_json;
            }
        } catch (e) {
            console.error('JSON Parse Error:', e.message, faculty.domains_json);
            return res.status(500).json({ error: 'Invalid domains_json format' });
        }
        res.json({
            name: faculty.name,
            email: faculty.email,
            phone: faculty.phone,
            domains: domains
        });
    });
});

// ✅ Update faculty form data
app.put('/api/faculty/:email', (req, res) => {
    const { email } = req.params;
    const { name, phone, domains } = req.body;
    const sql = 'UPDATE faculty SET name = ?, phone = ?, domains_json = ? WHERE email = ?';
    const domainsJson = JSON.stringify(domains);
    db.query(sql, [name, phone, domainsJson, email], (err, result) => {
        if (err) {
            console.error('Update Error:', err);
            return res.status(500).json({ error: 'Update failed' });
        }
        res.json({ message: 'Faculty updated successfully' });
    });
});

// ✅ Form enable/disable check (for faculty_form)
app.get('/api/formstate/faculty_form', (req, res) => {
    const sql = 'SELECT is_disabled FROM form_state WHERE form_name = "faculty_form" LIMIT 1';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: 'Error fetching form state' });
        if (results.length === 0) return res.json({ is_disabled: 0 });
        res.json({ is_disabled: results[0].is_disabled });
    });
});

app.get('/api/student/view', (req, res) => {
    const email = req.query.email;
    db.query('SELECT * FROM stud WHERE email = ?', [email], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (result.length === 0) return res.status(404).json({ error: 'Student not found' });
        res.json(result[0]);
    });
});

// ✅ Get students assigned to a specific faculty (by email)
app.get('/api/faculty/students/:email', (req, res) => {
    const { email } = req.params;
    // First get faculty ID using email
    db.query('SELECT id FROM faculty WHERE email = ?', [email], (err, result) => {
        if (err || result.length === 0) {
            return res.status(404).json({ error: 'Faculty not found' });
        }
        const facultyId = result[0].id;
        // Now fetch assigned students
        const query = `
            SELECT * FROM stud
            WHERE assigned_to = ?
        `;
        db.query(query, [facultyId], (err2, results) => {
            if (err2) return res.status(500).json({ error: 'Error fetching students' });
            res.json(results);
        });
    });
});

// Add these routes to your server.js file

// ✅ UPDATE student profile with resume replacement
app.put('/api/student/edit/:id', upload.single('resume'), async (req, res) => {
    const { id } = req.params;
    const { name, institution, email, cgpa, domain } = req.body;
    
    try {
        // Get current student data to check for existing resume
        db.query('SELECT resume FROM stud WHERE id = ?', [id], (err, result) => {
            if (err) {
                console.error('Error fetching current student data:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            if (result.length === 0) {
                return res.status(404).json({ error: 'Student not found' });
            }
            
            const currentStudent = result[0];
            const oldResumeFileName = currentStudent.resume;
            
            // Prepare the new resume filename
            let newResumeFileName = oldResumeFileName; // Keep old resume by default
            
            if (req.file) {
                // Generate new filename
                const cleanName = name?.replace(/\s+/g, '') || 'user';
                const emailPrefix = email?.split('@')[0]?.replace(/[^a-zA-Z0-9]/g, '') || 'email';
                const timestamp = Date.now();
                const ext = path.extname(req.file.originalname);
                newResumeFileName = `${cleanName}_${emailPrefix}_${timestamp}${ext}`;
                
                // Move the uploaded file to correct location
                const oldPath = req.file.path;
                const newPath = path.join(__dirname, 'resume', newResumeFileName);
                
                try {
                    fs.renameSync(oldPath, newPath);
                    console.log(`✅ New resume saved as: ${newResumeFileName}`);
                    
                    // Delete the old resume file
                    if (oldResumeFileName && oldResumeFileName !== newResumeFileName) {
                        const oldFilePath = path.join(__dirname, 'resume', oldResumeFileName);
                        if (fs.existsSync(oldFilePath)) {
                            fs.unlinkSync(oldFilePath);
                            console.log(`🗑️ Deleted old resume: ${oldResumeFileName}`);
                        }
                    }
                } catch (fileError) {
                    console.error('Error handling resume file:', fileError);
                    return res.status(500).json({ error: 'Error handling resume file' });
                }
            }
            
            // Update the student record
            const updateQuery = `
                UPDATE stud 
                SET name = ?, institution = ?, cgpa = ?, domain = ?, resume = ? 
                WHERE id = ?
            `;
            
            db.query(updateQuery, [name, institution, cgpa, domain, newResumeFileName, id], (updateErr, updateResult) => {
                if (updateErr) {
                    console.error('Error updating student:', updateErr);
                    return res.status(500).json({ error: 'Failed to update student profile' });
                }
                
                if (updateResult.affectedRows === 0) {
                    return res.status(404).json({ error: 'Student not found' });
                }
                
                console.log(`✅ Student profile updated successfully: ${name} (${email})`);
                res.json({ 
                    message: 'Profile updated successfully',
                    resumeUpdated: !!req.file
                });
            });
        });
        
    } catch (error) {
        console.error('Error in student edit route:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Add these routes to your existing server.js file

// ✅ GET student data by email (this route is missing)
app.get('/api/student/view', (req, res) => {
    const email = req.query.email;
    
    if (!email) {
        return res.status(400).json({ error: 'Email parameter is required' });
    }
    
    const query = `
        SELECT s.*, f.name AS assigned_to_name 
        FROM stud s 
        LEFT JOIN faculty f ON s.assigned_to = f.id 
        WHERE s.email = ?
    `;
    
    db.query(query, [email], (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (result.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        
        const student = result[0];
        res.json({
            id: student.id,
            name: student.name,
            institution: student.institution,
            email: student.email,
            cgpa: student.cgpa,
            domain: student.domain,
            resume: student.resume,
            assigned_to: student.assigned_to,
            assigned_to_name: student.assigned_to_name,
            created_at: student.created_at
        });
    });
});

// ✅ UPDATE student profile with resume replacement
app.put('/api/student/edit/:id', upload.single('resume'), async (req, res) => {
    const { id } = req.params;
    const { name, institution, email, cgpa, domain } = req.body;
    
    try {
        // First, get the current student data to check for existing resume
        db.query('SELECT resume FROM stud WHERE id = ?', [id], (err, result) => {
            if (err) {
                console.error('Error fetching current student data:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            if (result.length === 0) {
                return res.status(404).json({ error: 'Student not found' });
            }
            
            const currentStudent = result[0];
            const oldResumeFileName = currentStudent.resume;
            
            // Prepare the new resume filename
            let newResumeFileName = oldResumeFileName; // Keep old resume by default
            
            if (req.file) {
                // Generate new filename using the same pattern as registration
                const cleanName = name?.replace(/\s+/g, '') || 'user';
                const emailPrefix = email?.split('@')[0]?.replace(/[^a-zA-Z0-9]/g, '') || 'email';
                const timestamp = Date.now();
                const ext = path.extname(req.file.originalname);
                newResumeFileName = `${cleanName}_${emailPrefix}_${timestamp}${ext}`;
                
                // Move the uploaded file to the correct location with new name
                const oldPath = req.file.path;
                const newPath = path.join(__dirname, 'resume', newResumeFileName);
                
                try {
                    fs.renameSync(oldPath, newPath);
                    console.log(`✅ New resume saved as: ${newResumeFileName}`);
                    
                    // Delete the old resume file if it exists and is different
                    if (oldResumeFileName && oldResumeFileName !== newResumeFileName) {
                        const oldFilePath = path.join(__dirname, 'resume', oldResumeFileName);
                        if (fs.existsSync(oldFilePath)) {
                            fs.unlinkSync(oldFilePath);
                            console.log(`🗑️ Deleted old resume: ${oldResumeFileName}`);
                        }
                    }
                } catch (fileError) {
                    console.error('Error handling resume file:', fileError);
                    return res.status(500).json({ error: 'Error handling resume file' });
                }
            }
            
            // Update the student record in database
            const updateQuery = `
                UPDATE stud 
                SET name = ?, institution = ?, cgpa = ?, domain = ?, resume = ? 
                WHERE id = ?
            `;
            
            db.query(updateQuery, [name, institution, cgpa, domain, newResumeFileName, id], (updateErr, updateResult) => {
                if (updateErr) {
                    console.error('Error updating student:', updateErr);
                    return res.status(500).json({ error: 'Failed to update student profile' });
                }
                
                if (updateResult.affectedRows === 0) {
                    return res.status(404).json({ error: 'Student not found' });
                }
                
                console.log(`✅ Student profile updated successfully: ${name} (${email})`);
                res.json({ 
                    message: 'Profile updated successfully',
                    resumeUpdated: !!req.file,
                    newResumeFileName: req.file ? newResumeFileName : undefined
                });
            });
        });
        
    } catch (error) {
        console.error('Error in student edit route:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ✅ Optional: Check if student can edit (prevents editing after assignment)
app.get('/api/student/can-edit/:email', (req, res) => {
    const { email } = req.params;
    
    // Check if student exists and if editing is allowed
    db.query('SELECT id, name, assigned_to FROM stud WHERE email = ?', [email], (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (result.length === 0) {
            return res.status(404).json({ error: 'Student not found' });
        }
        
        const student = result[0];
        
        // Allow editing only if not assigned to faculty (optional logic)
        const canEdit = !student.assigned_to;
        
        res.json({ 
            canEdit: canEdit,
            reason: student.assigned_to ? 'Student already assigned to faculty' : 'Can edit',
            studentExists: true
        });
    });
});

// Add this after your existing routes in server.js

// ✅ In-memory storage for OTPs (you can also use Redis or database table)
const otpStorage = new Map(); // Format: { email: { otp: '123456', expires: timestamp } }

// ✅ Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Add this import at the top with your other template imports
const sendOTPTemplate = require('./templates/sendotp');

// Replace the existing sendOTPEmail function with this updated version:
const sendOTPEmail = async (email, otp, name = 'Admin') => {
    const mailOptions = {
        from: 'bhatraaghu6@gmail.com',
        to: email,
        subject: 'Password Reset OTP - Summer Internship Program',
        html: sendOTPTemplate(name, otp)
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP email sent to ${email}`);
        return { success: true };
    } catch (error) {
        console.error('❌ Failed to send OTP email:', error.message);
        return { success: false, error: error.message };
    }
};

// ✅ ROUTE 1: Initiate forgot password process
app.post('/forgot-password', (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    // Check if email exists in control table
    db.query('SELECT * FROM control WHERE email = ?', [email], async (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Database error' });
        }

        if (result.length === 0) {
            return res.status(404).json({ error: 'Email not found in admin records' });
        }

        // Generate OTP
        const otp = generateOTP();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes from now

        // Store OTP in memory
        otpStorage.set(email, {
            otp: otp,
            expires: expiresAt,
            verified: false
        });

        // Send OTP email
        try {
            const emailResult = await sendOTPEmail(email, otp, 'Admin');
            
            if (emailResult.success) {
                console.log(`✅ OTP generated and sent to ${email}: ${otp}`);
                res.json({ 
                    message: 'OTP sent to your email address',
                    emailSent: true 
                });
            } else {
                // Remove OTP from storage if email failed
                otpStorage.delete(email);
                res.status(500).json({ 
                    error: 'Failed to send OTP email',
                    emailSent: false,
                    details: emailResult.error 
                });
            }
        } catch (error) {
            console.error('Error sending OTP:', error);
            otpStorage.delete(email);
            res.status(500).json({ 
                error: 'Failed to send OTP email',
                emailSent: false 
            });
        }
    });
});

// ✅ ROUTE 2: Verify OTP
app.post('/verify-otp', (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ error: 'Email and OTP are required' });
    }

    // Check if OTP exists for this email
    const storedOTPData = otpStorage.get(email);
    
    if (!storedOTPData) {
        return res.status(400).json({ error: 'No OTP found for this email. Please request a new one.' });
    }

    // Check if OTP has expired
    if (Date.now() > storedOTPData.expires) {
        otpStorage.delete(email);
        return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    // Verify OTP
    if (storedOTPData.otp !== otp.toString()) {
        return res.status(400).json({ error: 'Invalid OTP. Please try again.' });
    }

    // Mark OTP as verified
    otpStorage.set(email, {
        ...storedOTPData,
        verified: true
    });

    console.log(`✅ OTP verified successfully for ${email}`);
    res.json({ 
        message: 'OTP verified successfully',
        verified: true 
    });
});

// ✅ ROUTE 3: Reset password
app.post('/reset-password', async (req, res) => {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
        return res.status(400).json({ error: 'Email and new password are required' });
    }

    // Check if OTP was verified for this email
    const storedOTPData = otpStorage.get(email);
    
    if (!storedOTPData || !storedOTPData.verified) {
        return res.status(400).json({ error: 'OTP not verified. Please verify OTP first.' });
    }

    // Check if OTP session has expired
    if (Date.now() > storedOTPData.expires) {
        otpStorage.delete(email);
        return res.status(400).json({ error: 'OTP session expired. Please start the process again.' });
    }

    try {
        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password in database
        db.query('UPDATE control SET password = ? WHERE email = ?', [hashedPassword, email], (err, result) => {
            if (err) {
                console.error('Database error during password update:', err);
                return res.status(500).json({ error: 'Failed to update password' });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({ error: 'Admin account not found' });
            }

            // Clear OTP from storage
            otpStorage.delete(email);

            console.log(`✅ Password reset successfully for admin: ${email}`);
            res.json({ 
                message: 'Password reset successfully',
                success: true 
            });
        });

    } catch (error) {
        console.error('Error hashing password:', error);
        res.status(500).json({ error: 'Failed to process password reset' });
    }
});

// ✅ ROUTE 4: Resend OTP (optional)
app.post('/resend-otp', (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    // Check if email exists in control table
    db.query('SELECT * FROM control WHERE email = ?', [email], async (err, result) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }

        if (result.length === 0) {
            return res.status(404).json({ error: 'Email not found in admin records' });
        }

        // Generate new OTP
        const otp = generateOTP();
        const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

        // Update OTP in storage
        otpStorage.set(email, {
            otp: otp,
            expires: expiresAt,
            verified: false
        });

        // Send new OTP
        try {
            const emailResult = await sendOTPEmail(email, otp, 'Admin');
            
            if (emailResult.success) {
                console.log(`✅ New OTP sent to ${email}: ${otp}`);
                res.json({ 
                    message: 'New OTP sent to your email',
                    emailSent: true 
                });
            } else {
                otpStorage.delete(email);
                res.status(500).json({ 
                    error: 'Failed to send OTP email',
                    emailSent: false 
                });
            }
        } catch (error) {
            console.error('Error resending OTP:', error);
            otpStorage.delete(email);
            res.status(500).json({ error: 'Failed to resend OTP' });
        }
    });
});

// ✅ Clean up expired OTPs periodically (runs every 5 minutes)
setInterval(() => {
    const now = Date.now();
    for (const [email, data] of otpStorage.entries()) {
        if (now > data.expires) {
            otpStorage.delete(email);
            console.log(`🧹 Cleaned up expired OTP for ${email}`);
        }
    }
}, 5 * 60 * 1000); // 5 minutes

// Add these routes to your existing server.js file

// ✅ GET dashboard statistics
app.get('/api/dashboard/stats', (req, res) => {
    // Get total students count
    const studentsQuery = 'SELECT COUNT(*) as total_students FROM stud';
    
    // Get total faculty count
    const facultyQuery = 'SELECT COUNT(*) as total_faculty FROM faculty';
    
    // Execute both queries
    db.query(studentsQuery, (err1, studentResult) => {
        if (err1) {
            console.error('Error fetching students count:', err1);
            return res.status(500).json({ error: 'Error fetching students data' });
        }
        
        db.query(facultyQuery, (err2, facultyResult) => {
            if (err2) {
                console.error('Error fetching faculty count:', err2);
                return res.status(500).json({ error: 'Error fetching faculty data' });
            }
            
            const stats = {
                totalStudents: studentResult[0].total_students,
                totalFaculty: facultyResult[0].total_faculty,
                totalRegistrations: studentResult[0].total_students + facultyResult[0].total_faculty
            };
            
            console.log('✅ Dashboard stats fetched:', stats);
            res.json(stats);
        });
    });
});

// ✅ GET additional dashboard metrics (optional - for more detailed analytics)
app.get('/api/dashboard/detailed-stats', (req, res) => {
    const queries = {
        totalStudents: 'SELECT COUNT(*) as count FROM stud',
        totalFaculty: 'SELECT COUNT(*) as count FROM faculty',
        assignedStudents: 'SELECT COUNT(*) as count FROM stud WHERE assigned_to IS NOT NULL',
        unassignedStudents: 'SELECT COUNT(*) as count FROM stud WHERE assigned_to IS NULL',
        studentsByDomain: 'SELECT domain, COUNT(*) as count FROM stud GROUP BY domain ORDER BY count DESC',
        facultyBySeniority: 'SELECT COUNT(*) as count FROM faculty WHERE seniority IS NOT NULL'
    };
    
    const results = {};
    let completed = 0;
    const totalQueries = Object.keys(queries).length;
    
    Object.entries(queries).forEach(([key, query]) => {
        db.query(query, (err, result) => {
            if (err) {
                console.error(`Error in ${key} query:`, err);
                results[key] = key.includes('ByDomain') ? [] : 0;
            } else {
                if (key === 'studentsByDomain') {
                    results[key] = result;
                } else {
                    results[key] = result[0].count;
                }
            }
            
            completed++;
            if (completed === totalQueries) {
                res.json(results);
            }
        });
    });
});

// Add this route to your server.js file after the existing dashboard routes

// Add this route to your server.js file after the existing dashboard routes

// ✅ GET domain statistics for bar chart (ALL domains)
app.get('/api/dashboard/domain-stats', (req, res) => {
    const query = `
        SELECT 
            domain, 
            COUNT(*) as count 
        FROM stud 
        WHERE domain IS NOT NULL AND domain != '' 
        GROUP BY domain 
        ORDER BY count DESC
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching domain statistics:', err);
            return res.status(500).json({ error: 'Error fetching domain statistics' });
        }
        
        // Transform the results to ensure proper formatting
        const domainStats = results.map(row => ({
            domain: row.domain,
            count: parseInt(row.count)
        }));
        
        console.log('✅ Domain statistics fetched:', domainStats);
        res.json(domainStats);
    });
});

app.listen(5000, () => {
    console.log("🚀 Server running on http://localhost:5000");
});
