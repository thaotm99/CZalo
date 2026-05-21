// Sample data for CZalo prototype — xe ghép driver context
// Messages from various Zalo groups that drivers monitor.

window.SAMPLE_MESSAGES = [
  { id: 1, group: 'Xe ghép HN-HP', sender: 'Minh Hà', avatar: '#FF6B6B', text: 'Có ai chạy Hà Nội - Hải Phòng 8h tối nay không ạ, 2 khách' },
  { id: 2, group: 'Xe ghép HN-NB', sender: 'Tuấn Anh', avatar: '#4ECDC4', text: 'Đặt 3 khách HN - Ninh Bình mai 10h sáng, có bác nào nhận k' },
  { id: 3, group: 'Xe ghép HN-HP', sender: 'Phương Linh', avatar: '#FFD93D', text: 'Mai 6h sáng Hải Phòng ra Hà Nội, 1 khách + 1 va li to' },
  { id: 4, group: 'Xe ghép Nội Bài', sender: 'Quang Hùng', avatar: '#A78BFA', text: 'Cần xe đi Nội Bài bay 14h, đón Cầu Giấy 11h30, 2 người' },
  { id: 5, group: 'Xe ghép HN-Lào Cai', sender: 'Mai Anh', avatar: '#34D399', text: 'Lào Cai - Hà Nội tối nay 22h, 4 người ạ, ai có 7 chỗ' },
  { id: 6, group: 'Xe ghép HN-Hà Nam', sender: 'Đức Long', avatar: '#FB923C', text: 'Đặt 2 khách Hà Nam - Hà Nội 5h chiều mai, gấp ạ' },
  { id: 7, group: 'Xe ghép HN-HP', sender: 'Thu Hương', avatar: '#F472B6', text: 'Ai đi từ Hà Nội về Hải Phòng 4h chiều liên hệ em với' },
  { id: 8, group: 'Tổng các tuyến', sender: 'Bảo Sơn', avatar: '#60A5FA', text: 'Chào shop, mai có xe từ HN đi Nam Định không?' },
  { id: 9, group: 'Xe ghép Nội Bài', sender: 'Linh Đan', avatar: '#FCD34D', text: 'Bay Nội Bài 6h sáng mai, cần đón Mỹ Đình 3h30 sáng, 1 khách' },
  { id: 10, group: 'Tổng các tuyến', sender: 'Hoàng Nam', avatar: '#A3E635', text: 'Bán xe Innova 2020 đời cũ, ai cần ib em ạ' },
  { id: 11, group: 'Xe ghép HN-NB', sender: 'Quỳnh Trang', avatar: '#F87171', text: 'Ninh Bình ra Hà Nội chiều nay 16h, 2 khách, có sẵn xe k ạ' },
  { id: 12, group: 'Xe ghép HN-HP', sender: 'Tiến Đạt', avatar: '#22D3EE', text: 'Hải Phòng - Hà Nội 7h tối mai, 1 khách' },
];

// History of caught rides (from previous days)
window.SAMPLE_HISTORY = [
  { id: 'h1', time: '14:32', date: 'Hôm nay', sender: 'Phương Linh', group: 'Xe ghép HN-HP', text: 'HP ra HN 6h sáng 1 khách', status: 'accepted' },
  { id: 'h2', time: '11:08', date: 'Hôm nay', sender: 'Quang Hùng', group: 'Xe ghép Nội Bài', text: 'Cần xe Nội Bài bay 14h, 2 người', status: 'accepted' },
  { id: 'h3', time: '09:45', date: 'Hôm nay', sender: 'Mai Anh', group: 'Xe ghép HN-Lào Cai', text: 'Lào Cai - Hà Nội tối nay 22h', status: 'missed' },
  { id: 'h4', time: '20:14', date: 'Hôm qua', sender: 'Đức Long', group: 'Xe ghép HN-Hà Nam', text: 'Hà Nam - Hà Nội 5h chiều', status: 'accepted' },
  { id: 'h5', time: '17:50', date: 'Hôm qua', sender: 'Thu Hương', group: 'Xe ghép HN-HP', text: 'HN - HP 4h chiều', status: 'accepted' },
  { id: 'h6', time: '08:21', date: 'Hôm qua', sender: 'Tuấn Anh', group: 'Xe ghép HN-NB', text: '3 khách HN - Ninh Bình 10h', status: 'declined' },
];

// Default keyword suggestions
window.KEYWORD_SUGGESTIONS = {
  pickup: ['Hà Nội', 'Hải Phòng', 'Ninh Bình', 'Nam Định', 'Lào Cai', 'Hà Nam', 'Nội Bài', 'Mỹ Đình', 'Cầu Giấy'],
  dropoff: ['Hải Phòng', 'Hà Nội', 'Ninh Bình', 'Nội Bài', 'Lào Cai', 'Quảng Ninh', 'Vinh', 'Thái Bình'],
};

// Quick reply templates
window.QUICK_REPLIES = [
  'OK em nhận',
  'Còn xe ạ, anh/chị inbox em',
  'Để mai em báo lại',
  'Em đầy xe rồi ạ, xin lỗi',
  'Mấy giờ đón ạ?',
  'Bao nhiêu khách ạ?',
];
