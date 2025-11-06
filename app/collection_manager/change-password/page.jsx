// app/change-password/page.jsx
'use client';
import { useState, useEffect } from 'react';
import { FaKey, FaLock, FaSave, FaUser, FaSpinner } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      Swal.fire({
        icon: 'error',
        title: 'غير مصرح',
        text: 'يرجى تسجيل الدخول أولاً',
        confirmButtonText: 'حسنًا'
      }).then(() => {
        router.push('/');
      });
      return;
    }

    try {
      const userData = JSON.parse(user);
      if (userData?.username) {
        setUsername(userData.username);
      } else {
        throw new Error('No username');
      }
    } catch (err) {
      localStorage.removeItem('user');
      router.push('/');
    }
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!username) {
      Swal.fire({
        icon: 'error',
        title: 'خطأ',
        text: 'لا يمكن تحديد المستخدم الحالي',
      });
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'خطأ',
        text: 'كلمات المرور الجديدة غير متطابقة',
        confirmButtonText: 'موافق',
      });
      setLoading(false);
      return;
    }

    const result = await Swal.fire({
      title: 'تأكيد تغيير كلمة المرور',
      text: 'هل أنت متأكد من تغيير كلمة المرور؟',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#2b6cb0',
      cancelButtonColor: '#718096',
      confirmButtonText: 'نعم، غيّرها',
      cancelButtonText: 'إلغاء'
    });

    if (!result.isConfirmed) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, username })
      });

      const data = await response.json().catch(() => ({
        success: false,
        message: 'استجابة غير صالحة من الخادم',
      }));

      if (data.success) {
        Swal.fire({
          icon: 'success',
          title: 'تم بنجاح',
          text: data.message,
          confirmButtonText: 'حسنًا',
          confirmButtonColor: '#2b6cb0'
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'فشل',
          text: data.message || 'حدث خطأ أثناء تغيير كلمة المرور',
          confirmButtonText: 'حسنًا',
          confirmButtonColor: '#e53e3e'
        });
      }
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'خطأ في الاتصال',
        text: 'تعذر الاتصال بالخادم، حاول لاحقًا',
        confirmButtonText: 'حسنًا'
      });
    } finally {
      setLoading(false);
    }
  };

  if (username === null) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>جاري التحميل...</p>

        <style jsx>{`
          .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 50vh;
            color: #2b6cb0;
            font-family: 'Tajawal', sans-serif;
          }
          .spinner {
            font-size: 2rem;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="container">
      <h2><FaKey className="fa-icon" /> تغيير كلمة المرور</h2>

      <div className="user-info">
        <FaUser className="fa-icon" />
        <span>المستخدم: <strong>{username}</strong></span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <div className="input-group">
            <input
              type="password"
              id="currentPassword"
              placeholder=" "
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              disabled={loading}
            />
            <label htmlFor="currentPassword" className="transparent-label">
              <FaLock className="fa-icon" /> كلمة المرور الحالية
            </label>
          </div>
        </div>

        <div className="form-group">
          <div className="input-group">
            <input
              type="password"
              id="newPassword"
              placeholder=" "
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              disabled={loading}
            />
            <label htmlFor="newPassword" className="transparent-label">
              <FaKey className="fa-icon" /> كلمة المرور الجديدة
            </label>
          </div>
        </div>

        <div className="form-group">
          <div className="input-group">
            <input
              type="password"
              id="confirmPassword"
              placeholder=" "
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
            />
            <label htmlFor="confirmPassword" className="transparent-label">
              <FaKey className="fa-icon" /> تأكيد كلمة المرور الجديدة
            </label>
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? (
            <>
              <FaSpinner className="spinner" /> جاري التغيير...
            </>
          ) : (
            <>
              <FaSave className="fa-icon" /> تغيير كلمة المرور
            </>
          )}
        </button>
      </form>

      <style jsx>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        :root {
          --primary: #2b6cb0;
          --secondary: #2c5282;
          --gradient: linear-gradient(135deg, var(--primary), var(--secondary));
          --text-secondary: #718096;
          --shadow-sm: 0 2px 5px rgba(0, 0, 0, 0.05);
          --shadow-md: 0 5px 15px rgba(0, 0, 0, 0.1);
          --transition: all 0.3s ease;
        }

        .container {
          width: 95%;
          max-width: 420px;
          margin: 40px auto;
          padding: 30px;
          border-radius: 16px;
          box-shadow: var(--shadow-md);
          background: #fff;
          direction: rtl;
          font-family: 'Tajawal', sans-serif;
          animation: fadeInUp 0.8s ease;
        }

        h2 {
          color: var(--primary);
          text-align: center;
          margin-bottom: 20px;
          font-size: 1.9rem;
          font-weight: 700;
          position: relative;
        }

        h2::after {
          content: '';
          position: absolute;
          bottom: -8px;
          right: 50%;
          transform: translateX(50%);
          width: 80px;
          height: 4px;
          background: var(--gradient);
          border-radius: 2px;
        }

        .user-info {
          text-align: center;
          margin-bottom: 25px;
          color: var(--text-secondary);
          font-size: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .user-info strong {
          color: var(--primary);
          font-weight: 600;
        }

        .form-group {
          margin-bottom: 24px;
        }

        .input-group {
          position: relative;
        }

        .input-group input {
          width: 100%;
          padding: 14px 16px;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          background: transparent;
          font-size: 1rem;
          color: #1a202c;
          transition: var(--transition);
          box-shadow: var(--shadow-sm);
        }

        .input-group input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 12px rgba(43, 108, 176, 0.25);
          outline: none;
        }

        .transparent-label {
          position: absolute;
          top: 50%;
          right: 16px;
          transform: translateY(-50%);
          color: var(--primary);
          font-size: 0.95rem;
          pointer-events: none;
          transition: var(--transition);
          background: transparent;
          opacity: 0.75;
        }

        .input-group input:focus ~ .transparent-label,
        .input-group input:not(:placeholder-shown) ~ .transparent-label {
          top: -10px;
          right: 12px;
          font-size: 0.8rem;
          font-weight: 600;
          opacity: 1;
          background: #fff;
          color: var(--primary);
        }

        .submit-btn {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: 12px;
          background: var(--gradient);
          color: white;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
          box-shadow: var(--shadow-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 768px) {
          .container { margin: 20px auto; padding: 20px; }
          h2 { font-size: 1.6rem; }
        }
      `}</style>
    </div>
  );
}
