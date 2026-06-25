import React, { useState, useEffect } from 'react';
import apiClient from '../config/api';

const OfficerDashboardPage = () => {
  // State quản lý số liệu Dashboard
  const [stats, setStats] = useState({
    totalApplications: 0,
    totalStudents: 0,
    draft: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
  });

  // State quản lý danh sách hồ sơ & bộ lọc
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State xử lý việc chấm điểm nhanh (Xem chi tiết/Duyệt)
  const [selectedApp, setSelectedApp] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [reviewStatus, setReviewStatus] = useState('Đạt');

  // Gọi API lấy dữ liệu khi trang được load hoặc khi bộ lọc thay đổi
  useEffect(() => {
    fetchDashboardData();
  }, [search, statusFilter]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // 1. Gọi API lấy số liệu thống kê tổng quan
      const statsRes = await apiClient.get('/dashboard/overview');
      if (statsRes.success) setStats(statsRes.data);

      // 2. Gọi API lấy danh sách hồ sơ cán bộ kèm bộ lọc
      const listRes = await apiClient.get(`/applications/officer?search=${search}&status=${statusFilter}`);
      if (listRes.success) setApplications(listRes.data);
      
      setError('');
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu từ server.');
    } finally {
      setLoading(false);
    }
  };

  // Xử lý gửi nhận xét và duyệt trạng thái hồ sơ
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!feedback.trim()) return alert('Vui lòng nhập nhận xét!');

    try {
      const res = await apiClient.post(`/applications/${selectedApp.id}/review`, {
        feedback: feedback,
        status: reviewStatus
      });

      if (res.success) {
        alert('Duyệt hồ sơ thành công!');
        setSelectedApp(null);
        setFeedback('');
        fetchDashboardData(); // Tải lại số liệu mới
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2>Trang Quản Lý & Phê Duyệt Hồ Sơ (Dành cho Cán bộ)</h2>
        <p>Hệ thống tự động đồng bộ thời gian thực từ database PostgreSQL</p>
      </header>

      {error && <div style={styles.errorBox}>{error}</div>}

      {/* --- PHẦN 1: THẺ THỐNG KÊ (CARDS) --- */}
      <div style={styles.statsGrid}>
        <div style={{ ...styles.statCard, borderLeft: '5px solid #1976d2' }}>
          <h4>Tổng số hồ sơ</h4>
          <p style={styles.statNumber}>{stats.totalApplications}</p>
        </div>
        <div style={{ ...styles.statCard, borderLeft: '5px solid #ff9800' }}>
          <h4>Chờ xét duyệt (Đã gửi)</h4>
          <p style={{ ...styles.statNumber, color: '#ff9800' }}>{stats.submitted}</p>
        </div>
        <div style={{ ...styles.statCard, borderLeft: '5px solid #4caf50' }}>
          <h4>Hồ sơ đạt danh hiệu</h4>
          <p style={{ ...styles.statNumber, color: '#4caf50' }}>{stats.approved}</p>
        </div>
        <div style={{ ...styles.statCard, borderLeft: '5px solid #00bcd4' }}>
          <h4>Yêu cầu bổ sung</h4>
          <p style={{ ...styles.statNumber, color: '#00bcd4' }}>{stats.pending}</p>
        </div>
      </div>

      {/* --- PHẦN 2: THANH BỘ LỌC (FILTERS) --- */}
      <div style={styles.filterBar}>
        <input
          type="text"
          placeholder="Tìm theo tên hoặc Mã SV..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.inputSearch}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={styles.selectFilter}
        >
          <option value="">-- Tất cả trạng thái --</option>
          <option value="Đang soạn">Đang soạn</option>
          <option value="Đã gửi">Đã gửi</option>
          <option value="Cần bổ sung">Cần bổ sung</option>
          <option value="Đạt">Đạt</option>
          <option value="Không đạt">Không đạt</option>
        </select>
      </div>

      {/* --- PHẦN 3: BẢNG DANH SÁCH HỒ SƠ --- */}
      {loading ? (
        <p>Đang tải dữ liệu hồ sơ...</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr style={{ backgroundColor: '#e0e0e0' }}>
              <th style={styles.th}>Mã SV</th>
              <th style={styles.th}>Họ và Tên</th>
              <th style={styles.th}>Lớp / Khoa</th>
              <th style={styles.th}>Cấp xét</th>
              <th style={styles.th}>Trạng thái</th>
              <th style={styles.th}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {applications.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ ...styles.td, textAlign: 'center' }}>Không tìm thấy hồ sơ nào phù hợp.</td>
              </tr>
            ) : (
              applications.map((app) => (
                <tr key={app.id} style={styles.trHover}>
                  <td style={styles.td}>{app.student_id}</td>
                  <td style={{ ...styles.td, fontWeight: 'bold' }}>{app.full_name}</td>
                  <td style={styles.td}>{app.class_name} - {app.faculty}</td>
                  <td style={styles.td}>{app.review_level}</td>
                  <td style={styles.td}>
                    <span style={getStatusBadgeStyle(app.status)}>{app.status}</span>
                  </td>
                  <td style={styles.td}>
                    <button style={styles.btnAction} onClick={() => setSelectedApp(app)}>
                      Xem & Duyệt
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* --- PHẦN 4: POPUP MODAL PHÊ DUYỆT HỒ SƠ --- */}
      {selectedApp && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <h3>Đánh giá hồ sơ: {selectedApp.full_name} ({selectedApp.student_id})</h3>
            <p><strong>Cấp xét tuyển mong muốn:</strong> {selectedApp.review_level}</p>
            <p style={{ color: '#666', fontSize: '13px' }}>
              *(Phiên bản v1: Nhập nhận xét tổng quan trực tiếp cho toàn bộ hồ sơ)
            </p>

            <form onSubmit={handleReviewSubmit} style={{ marginTop: '15px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
                Chọn kết quả xét duyệt:
              </label>
              <select 
                value={reviewStatus} 
                onChange={(e) => setReviewStatus(e.target.value)}
                style={styles.modalSelect}
              >
                <option value="Đạt">Đạt (Đủ tiêu chuẩn 5 Tốt)</option>
                <option value="Cần bổ sung">Cần bổ sung (Thiếu minh chứng)</option>
                <option value="Không đạt">Không đạt</option>
              </select>

              <label style={{ display: 'block', margin: '15px 0 8px 0', fontWeight: 'bold' }}>
                Nội dung góp ý / Nhận xét chi tiết:
              </label>
              <textarea
                rows="4"
                placeholder="Nhập lý do đạt hoặc hướng dẫn sinh viên bổ sung thêm minh chứng cụ thể..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                style={styles.modalTextarea}
              />

              <div style={styles.modalActions}>
                <button type="submit" style={styles.btnSubmitReview}>Lưu kết quả</button>
                <button type="button" style={styles.btnCancel} onClick={() => setSelectedApp(null)}>Đóng</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Hàm bổ trợ đổi màu badge theo trạng thái hồ sơ
const getStatusBadgeStyle = (status) => {
  const base = { padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' };
  if (status === 'Đang soạn') return { ...base, backgroundColor: '#f5f5f5', color: '#666' };
  if (status === 'Đã gửi') return { ...base, backgroundColor: '#fff3e0', color: '#e65100' };
  if (status === 'Cần bổ sung') return { ...base, backgroundColor: '#e0f7fa', color: '#006064' };
  if (status === 'Đạt') return { ...base, backgroundColor: '#e8f5e9', color: '#1b5e20' };
  return { ...base, backgroundColor: '#ffebee', color: '#b71c1c' }; // Không đạt
};

const styles = {
  container: { padding: '30px', fontFamily: 'Arial, sans-serif', backgroundColor: '#fafbfc', minHeight: '100vh' },
  header: { marginBottom: '25px' },
  errorBox: { padding: '12px', backgroundColor: '#ffebee', color: '#c62828', marginBottom: '15px', borderRadius: '4px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' },
  statCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  statNumber: { fontSize: '28px', fontWeight: 'bold', margin: '10px 0 0 0', color: '#333' },
  filterBar: { display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' },
  inputSearch: { padding: '10px', width: '300px', borderRadius: '6px', border: '1px solid #ccc' },
  selectFilter: { padding: '10px', borderRadius: '6px', border: '1px solid #ccc' },
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  th: { padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd', fontSize: '14px', color: '#555' },
  td: { padding: '12px', borderBottom: '1px solid #eee', fontSize: '14px' },
  btnAction: { backgroundColor: '#0288d1', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalBox: { backgroundColor: '#fff', padding: '25px', borderRadius: '8px', maxWidth: '500px', width: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' },
  modalSelect: { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
  modalTextarea: { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', resize: 'vertical', boxSizing: 'border-box' },
  modalActions: { display: 'flex', gap: '10px', marginTop: '20px', justifyContent: 'flex-end' },
  btnSubmitReview: { backgroundColor: '#4caf50', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  btnCancel: { backgroundColor: '#757575', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }
};

export default OfficerDashboardPage;