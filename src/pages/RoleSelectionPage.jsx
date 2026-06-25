import React from 'react';
import { useNavigate } from 'react-router-dom';

const RoleSelectionPage = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>HỆ THỐNG ĐÁNH GIÁ MINI</h1>
        <h2 style={styles.subtitle}>Xét Chọn Danh Hiệu "Sinh Viên 5 Tốt"</h2>
        <p style={styles.description}>
          Vui lòng chọn vai trò của bạn để tiếp tục vào hệ thống ứng dụng.
        </p>
      </header>

      <div style={styles.cardContainer}>
        {/* Lựa chọn cho Sinh viên */}
        <div style={styles.card} onClick={() => navigate('/student-dashboard')}>
          <div style={{ ...styles.iconBg, backgroundColor: '#e3f2fd' }}>
            <span style={{ fontSize: '40px' }}>🎓</span>
          </div>
          <h3 style={styles.cardTitle}>Dành cho Sinh Viên</h3>
          <p style={styles.cardDescription}>
            Khai báo thông tin cá nhân, chuẩn bị minh chứng và theo dõi tiến độ hồ sơ xét duyệt của mình.
          </p>
          <button style={{ ...styles.btn, backgroundColor: '#1976d2' }}>
            Vào khu vực Sinh Viên
          </button>
        </div>

        {/* Lựa chọn cho Cán bộ */}
        <div style={styles.card} onClick={() => navigate('/officer-dashboard')}>
          <div style={{ ...styles.iconBg, backgroundColor: '#f3e5f5' }}>
            <span style={{ fontSize: '40px' }}>💼</span>
          </div>
          <h3 style={styles.cardTitle}>Dành cho Cán Bộ</h3>
          <p style={styles.cardDescription}>
            Xem danh sách hồ sơ cần duyệt, kiểm tra các minh chứng, để lại nhận xét và cập nhật trạng thái.
          </p>
          <button style={{ ...styles.btn, backgroundColor: '#9c27b0' }}>
            Vào trang Quản Lý
          </button>
        </div>
      </div>

      <footer style={styles.footer}>
        <p>© 2026 Faculty of Information Technology - Version 1.0 (No-Auth)</p>
      </footer>
    </div>
  );
};

// CSS Inline giúp chạy ngay không cần cài thêm thư viện UI bên ngoài
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f7fb',
    fontFamily: 'Arial, sans-serif',
    padding: '20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
  },
  title: {
    fontSize: '28px',
    color: '#0d47a1',
    margin: '0 0 10px 0',
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: '20px',
    color: '#333',
    margin: '0 0 15px 0',
  },
  description: {
    color: '#666',
    fontSize: '15px',
  },
  cardContainer: {
    display: 'flex',
    gap: '30px',
    flexWrap: 'wrap',
    justifyContent: 'center',
    maxWidth: '900px',
    width: '100%',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '30px',
    width: '320px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  iconBg: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  cardTitle: {
    fontSize: '18px',
    margin: '0 0 12px 0',
    color: '#222',
  },
  cardDescription: {
    fontSize: '14px',
    color: '#777',
    lineHeight: '1.5',
    marginBottom: '25px',
    flexGrow: 1,
  },
  btn: {
    color: '#fff',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
    width: '100%',
    transition: 'opacity 0.2s',
  },
  footer: {
    marginTop: '50px',
    color: '#aaa',
    fontSize: '12px',
  },
};

export default RoleSelectionPage;