import React, { useState } from 'react';
import apiClient from '../config/api';

const StudentDashboardPage = () => {
  // 1. Quản lý thông tin sinh viên & hồ sơ
  const [studentId, setStudentId] = useState('');
  const [studentInfo, setStudentInfo] = useState(null);
  const [application, setApplication] = useState(null);
  const [criteriaDetails, setCriteriaDetails] = useState([]); // Chứa danh sách 5 tiêu chí + minh chứng

  // Form tạo hồ sơ mới
  const [reviewLevel, setReviewLevel] = useState('Cấp Khoa');
  const [schoolYear, setSchoolYear] = useState('2025-2026');

  // Form thêm minh chứng nhanh cho một tiêu chí
  const [activeCriteriaId, setActiveCriteriaId] = useState(null);
  const [evidenceName, setEvidenceName] = useState('');
  const [evidenceLink, setEvidenceLink] = useState('');

  // Tra cứu thông tin hồ sơ của sinh viên dựa trên MSSV
  const handleCheckProfile = async (e) => {
    e.preventDefault();
    if (!studentId.trim()) return alert('Vui lòng nhập Mã số sinh viên!');

    try {
      // Tìm thông tin sinh viên trước
      const studentRes = await apiClient.get(`/students/${studentId}`);
      if (studentRes.success) {
        setStudentInfo(studentRes.data);
        
        // Sau đó tìm hồ sơ sinh viên
        const appRes = await apiClient.get(`/applications/student/${studentId}`);
        if (appRes.success && appRes.data) {
          setApplication(appRes.data);
          // Nếu có hồ sơ, lấy tiếp chi tiết 5 tiêu chí & minh chứng
          fetchCriteriaDetails(appRes.data.id);
        } else {
          setApplication(null);
          setCriteriaDetails([]);
        }
      }
    } catch (err) {
      alert(err.message || 'Sinh viên chưa tồn tại. Vui lòng tạo tài liệu mẫu trong database trước!');
    }
  };

  const fetchCriteriaDetails = async (appId) => {
    const res = await apiClient.get(`/applications/${appId}/details`);
    if (res.success) setCriteriaDetails(res.data);
  };

  // Khởi tạo hồ sơ mới
  const handleCreateApp = async () => {
    try {
      const res = await apiClient.post('/applications', {
        student_id: studentId,
        review_level: reviewLevel,
        school_year: schoolYear
      });
      if (res.success) {
        alert('Khởi tạo hồ sơ thành công!');
        setApplication(res.data);
        fetchCriteriaDetails(res.data.id);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Thêm minh chứng vào tiêu chí
  const handleAddEvidence = async (e) => {
    e.preventDefault();
    try {
      const res = await apiClient.post('/applications/evidences', {
        criteria_id: activeCriteriaId,
        evidence_name: evidenceName,
        evidence_link: evidenceLink
      });
      if (res.success) {
        alert('Thêm minh chứng thành công!');
        setEvidenceName('');
        setEvidenceLink('');
        setActiveCriteriaId(null);
        fetchCriteriaDetails(application.id); // Tải lại giao diện minh chứng
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // Nộp hồ sơ đi xét duyệt
  const handleSubmitApp = async () => {
    if (!window.confirm('Bạn có chắc chắn muốn nộp hồ sơ? Sau khi nộp sẽ không thể chỉnh sửa minh chứng.')) return;
    try {
      const res = await apiClient.post(`/applications/${application.id}/submit`);
      if (res.success) {
        alert('Nộp hồ sơ xét duyệt thành công!');
        setApplication(res.data);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2>Khu vực dành cho Sinh Viên Xét Tuyển</h2>
        <p>Tra cứu hồ sơ danh hiệu Sinh viên 5 Tốt bằng Mã số sinh viên</p>
      </header>

      {/* --- PHẦN BƯỚC 1: TRA CỨU HỒ SƠ --- */}
      <div style={styles.card}>
        <form onSubmit={handleCheckProfile} style={styles.searchForm}>
          <input
            type="text"
            placeholder="Nhập MSSV của bạn (Ví dụ: SV123456)..."
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.btnCheck}>Kiểm tra hồ sơ</button>
        </form>
      </div>

      {studentInfo && (
        <div style={styles.profileSection}>
          <h3>Sinh viên: {studentInfo.full_name} - Lớp: {studentInfo.class_name}</h3>
          <p><strong>Khoa:</strong> {studentInfo.faculty} | <strong>Email:</strong> {studentInfo.email}</p>
        </div>
      )}

      {/* --- PHẦN BƯỚC 2: KHỞI TẠO HỒ SƠ (NẾU CHƯA CÓ) --- */}
      {studentInfo && !application && (
        <div style={{ ...styles.card, backgroundColor: '#fff3e0' }}>
          <h4>Bạn chưa có hồ sơ xét danh hiệu Sinh viên 5 Tốt cho năm học này!</h4>
          <p style={{ fontSize: '14px', color: '#555' }}>Vui lòng chọn cấp xét tuyển mong muốn để khởi tạo biểu mẫu:</p>
          <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
            <select value={reviewLevel} onChange={(e) => setReviewLevel(e.target.value)} style={styles.select}>
              <option value="Cấp Khoa">Cấp Khoa</option>
              <option value="Cấp Trường">Cấp Trường</option>
            </select>
            <button onClick={handleCreateApp} style={styles.btnCreate}>Khởi tạo 5 Tiêu Chí Ngay</button>
          </div>
        </div>
      )}

      {/* --- PHẦN BƯỚC 3: CHI TIẾT 5 TIÊU CHÍ VÀ THÊM MINH CHỨNG --- */}
      {application && (
        <div>
          <div style={styles.appStatusHeader}>
            <div>
              <h4>Trạng thái hồ sơ xét duyệt: 
                <span style={{ ...getStatusBadgeStyle(application.status), marginLeft: '10px' }}>
                  {application.status}
                </span>
              </h4>
              <p style={{ fontSize: '13px', color: '#666', marginTop: '5px' }}>
                Năm học: {application.school_year} | Cấp xét: {application.review_level}
              </p>
            </div>
            {(application.status === 'Đang soạn' || application.status === 'Cần bổ sung') && (
              <button onClick={handleSubmitApp} style={styles.btnSubmitApp}>
                🚀 Gửi nộp hồ sơ xét duyệt
              </button>
            )}
          </div>

          <h3 style={{ marginTop: '25px', marginBottom: '15px' }}>Danh sách minh chứng theo 5 tiêu chí</h3>
          <div style={styles.criteriaList}>
            {criteriaDetails.map((criterion) => (
              <div key={criterion.id} style={styles.criterionCard}>
                <div style={styles.criterionTitleBar}>
                  <h5>{criterion.criteria_name}</h5>
                  <span style={getStatusBadgeStyle(criterion.status)}>{criterion.status}</span>
                </div>

                {/* Danh sách minh chứng hiện có */}
                <div style={styles.evidenceListZone}>
                  {criterion.evidences && criterion.evidences.length > 0 ? (
                    criterion.evidences.map((ev) => (
                      <div key={ev.id} style={styles.evidenceItem}>
                        <span>📂 <strong>{ev.evidence_name}</strong></span>
                        <a href={ev.evidence_link} target="_blank" rel="noreferrer" style={styles.link}>
                          Xem liên kết Drive ↗
                        </a>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: '#999', fontSize: '13px', fontStyle: 'italic' }}>Chưa có tài liệu minh chứng nào được đính kèm.</p>
                  )}
                </div>

                {/* Nút bật form đính kèm minh chứng */}
                {(application.status === 'Đang soạn' || application.status === 'Cần bổ sung') && (
                  <button 
                    onClick={() => setActiveCriteriaId(criterion.id)} 
                    style={styles.btnOpenAddEvidence}
                  >
                    + Đính kèm minh chứng mới
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- BOX POPUP THÊM MINH CHỨNG NHANH --- */}
      {activeCriteriaId && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalBox}>
            <h4>Thêm tài liệu minh chứng</h4>
            <form onSubmit={handleAddEvidence} style={{ marginTop: '15px' }}>
              <input
                type="text"
                placeholder="Tên minh chứng (Ví dụ: Giấy chứng nhận hiến máu, Bảng điểm...)"
                value={evidenceName}
                onChange={(e) => setEvidenceName(e.target.value)}
                required
                style={{ ...styles.input, width: '100%', marginBottom: '12px' }}
              />
              <input
                type="url"
                placeholder="Đường dẫn liên kết (Ví dụ: Link Google Drive chứa ảnh chứng nhận)"
                value={evidenceLink}
                onChange={(e) => setEvidenceLink(e.target.value)}
                required
                style={{ ...styles.input, width: '100%', marginBottom: '15px' }}
              />
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="submit" style={styles.btnSubmitReview}>Lưu minh chứng</button>
                <button type="button" style={styles.btnCancel} onClick={() => setActiveCriteriaId(null)}>Hủy</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Sử dụng lại hàm đổi màu badge trạng thái ở cấu trúc trên
const getStatusBadgeStyle = (status) => {
  const base = { padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' };
  if (status === 'Đang soạn' || status === 'Chưa có minh chứng') return { ...base, backgroundColor: '#f5f5f5', color: '#666' };
  if (status === 'Đã gửi' || status === 'Đã có minh chứng') return { ...base, backgroundColor: '#fff3e0', color: '#e65100' };
  if (status === 'Cần bổ sung') return { ...base, backgroundColor: '#e0f7fa', color: '#006064' };
  if (status === 'Đạt') return { ...base, backgroundColor: '#e8f5e9', color: '#1b5e20' };
  return { ...base, backgroundColor: '#ffebee', color: '#b71c1c' };
};

const styles = {
  container: { padding: '30px', fontFamily: 'Arial, sans-serif', backgroundColor: '#fafbfc', minHeight: '100vh' },
  header: { marginBottom: '25px' },
  card: { backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', marginBottom: '25px' },
  searchForm: { display: 'flex', gap: '15px' },
  input: { padding: '12px', width: '350px', borderRadius: '6px', border: '1px solid #ccc', fontSize: '14px' },
  btnCheck: { backgroundColor: '#1976d2', color: '#fff', border: 'none', padding: '0 24px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' },
  profileSection: { backgroundColor: '#e3f2fd', padding: '15px 20px', borderRadius: '6px', marginBottom: '25px' },
  select: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
  btnCreate: { backgroundColor: '#ff9800', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  appStatusHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' },
  btnSubmitApp: { backgroundColor: '#4caf50', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '6px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer' },
  criteriaList: { display: 'flex', flexDirection: 'column', gap: '20px' },
  criterionCard: { backgroundColor: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #eee' },
  criterionTitleBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f0f0f0', paddingBottom: '10px', marginBottom: '12px' },
  evidenceListZone: { marginBottom: '15px' },
  evidenceItem: { display: 'flex', justifyContent: 'space-between', backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '4px', marginBottom: '8px', fontSize: '14px' },
  link: { color: '#1976d2', textDecoration: 'none', fontWeight: 'bold' },
  btnOpenAddEvidence: { backgroundColor: '#fff', color: '#1976d2', border: '1px dashed #1976d2', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalBox: { backgroundColor: '#fff', padding: '25px', borderRadius: '8px', width: '450px' },
  btnSubmitReview: { backgroundColor: '#4caf50', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' },
  btnCancel: { backgroundColor: '#757575', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }
};

export default StudentDashboardPage;