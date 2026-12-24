import type { Locale } from './i18n';

export interface AccountCopy {
  title: string;
  notConfigured: string;
  signOut: string;
  balance: string;
  totalTopup: string;
  totalSpent: string;
  unlockedCount: string;
  topupTitle: string;
  topupDesc: string;
  amountLabel: string;
  topupButton: string;
  topupTooMany: string;
  topupInvalid: string;
  pendingTitle: string;
  bankName: string;
  bankAccount: string;
  bankHolder: string;
  transferAmount: string;
  memo: string;
  expiresAt: string;
  bankNote: string;
  toolsTitle: string;
  toolsDesc: string;
  unlock: string;
  open: string;
  opened: string;
  needTopup: string;
  errorAuth: string;
  errorTool: string;
  errorProvider: string;
  ledgerTitle: string;
  colTime: string;
  colKind: string;
  colAmount: string;
  colBalance: string;
  colRef: string;
  kindTopup: string;
  kindPurchase: string;
  kindAdjust: string;
  noTransactions: string;
  noTools: string;
  signIn: string;
  account: string;
  paidBadge: string;
  freeNotice: string;
  dataTitle: string;
  dataDesc: string;
  exportButton: string;
  deleteTitle: string;
  deleteDesc: string;
  deleteEmailLabel: string;
  deleteAck: string;
  deleteButton: string;
  deleteBalanceError: string;
  deleteError: string;
  deleteConfirmError: string;
  legalLinks: string;
}

export const ACCOUNT_COPY: Record<Locale, AccountCopy> = {
  vi: {
    title: 'Tài khoản',
    notConfigured: 'Hệ thống tài khoản chưa được cấu hình.',
    signOut: 'Đăng xuất',
    balance: 'Số dư',
    totalTopup: 'Tổng đã nạp',
    totalSpent: 'Tổng đã chi',
    unlockedCount: 'Công cụ đã mở',
    topupTitle: 'Nạp tiền',
    topupDesc: 'Chọn số tiền, sau đó chuyển khoản đúng nội dung để được cộng tự động.',
    amountLabel: 'Số tiền (VND)',
    topupButton: 'Tạo đơn nạp',
    topupTooMany: 'Bạn đang có quá nhiều đơn nạp. Vui lòng chờ đơn cũ hết hạn hoặc thanh toán.',
    topupInvalid: 'Số tiền không hợp lệ.',
    pendingTitle: 'Đơn nạp đang chờ thanh toán',
    bankName: 'Ngân hàng',
    bankAccount: 'Số tài khoản',
    bankHolder: 'Chủ tài khoản',
    transferAmount: 'Số tiền chuyển',
    memo: 'Nội dung chuyển khoản',
    expiresAt: 'Hết hạn',
    bankNote: 'Nhập đúng nội dung chuyển khoản. Sai nội dung sẽ cần đối soát thủ công.',
    toolsTitle: 'Công cụ trả phí',
    toolsDesc: 'Mỗi công cụ chỉ trừ tiền một lần. Sau khi mở khóa, bạn dùng vĩnh viễn.',
    unlock: 'Mở khóa',
    open: 'Mở công cụ',
    opened: 'Đã mở',
    needTopup: 'Số dư chưa đủ để mở công cụ này. Vui lòng nạp thêm.',
    errorAuth: 'Đăng nhập chưa thành công. Vui lòng thử lại.',
    errorTool: 'Không thể mở công cụ lúc này. Vui lòng thử lại sau.',
    errorProvider: 'Chỉ hỗ trợ đăng nhập bằng Google.',
    ledgerTitle: 'Lịch sử giao dịch',
    colTime: 'Thời gian',
    colKind: 'Loại',
    colAmount: 'Số tiền',
    colBalance: 'Số dư sau',
    colRef: 'Mã',
    kindTopup: 'Nạp tiền',
    kindPurchase: 'Mở khóa',
    kindAdjust: 'Điều chỉnh',
    noTransactions: 'Chưa có giao dịch nào.',
    noTools: 'Chưa có công cụ trả phí.',
    signIn: 'Đăng nhập',
    account: 'Tài khoản',
    paidBadge: 'Trả phí',
    freeNotice: 'Hiện tất cả công cụ đều miễn phí (0đ). Không có khoản thanh toán nào được thu.',
    dataTitle: 'Dữ liệu cá nhân',
    dataDesc: 'Bạn có quyền tải bản sao dữ liệu của mình và xóa tài khoản bất kỳ lúc nào.',
    exportButton: 'Tải dữ liệu của tôi (JSON)',
    deleteTitle: 'Xóa tài khoản',
    deleteDesc: 'Xóa tài khoản sẽ gỡ thông tin cá nhân và đăng xuất bạn khỏi mọi thiết bị. Lịch sử giao dịch được giữ lại dưới dạng ẩn danh theo quy định kế toán. Chỉ xóa được khi số dư bằng 0.',
    deleteEmailLabel: 'Nhập đúng địa chỉ email của bạn để xác nhận',
    deleteAck: 'Tôi hiểu việc xóa tài khoản không thể hoàn tác.',
    deleteButton: 'Xóa tài khoản vĩnh viễn',
    deleteBalanceError: 'Không thể xóa khi còn số dư. Vui lòng liên hệ để được hoàn tiền trước.',
    deleteError: 'Không thể xóa tài khoản lúc này. Vui lòng thử lại sau.',
    deleteConfirmError: 'Email xác nhận không khớp hoặc bạn chưa tick xác nhận.',
    legalLinks: 'Điều khoản · Bảo mật · An toàn thông tin',
  },
  en: {
    title: 'Account',
    notConfigured: 'The account system is not configured yet.',
    signOut: 'Sign out',
    balance: 'Balance',
    totalTopup: 'Total topped up',
    totalSpent: 'Total spent',
    unlockedCount: 'Tools unlocked',
    topupTitle: 'Top up',
    topupDesc: 'Choose an amount, then transfer with the exact memo to be credited automatically.',
    amountLabel: 'Amount (VND)',
    topupButton: 'Create top-up order',
    topupTooMany: 'You have too many open top-up orders. Wait for old ones to expire or be paid.',
    topupInvalid: 'Invalid amount.',
    pendingTitle: 'Pending top-up order',
    bankName: 'Bank',
    bankAccount: 'Account number',
    bankHolder: 'Account holder',
    transferAmount: 'Transfer amount',
    memo: 'Transfer memo',
    expiresAt: 'Expires',
    bankNote: 'Use the exact memo. Wrong memos require manual review.',
    toolsTitle: 'Paid tools',
    toolsDesc: 'Each tool is charged once. After unlocking, it stays available to you.',
    unlock: 'Unlock',
    open: 'Open tool',
    opened: 'Unlocked',
    needTopup: 'Your balance is not enough to unlock this tool. Please top up.',
    errorAuth: 'Sign-in did not complete. Please try again.',
    errorTool: 'The tool cannot be opened right now. Please try again later.',
    errorProvider: 'Only Google sign-in is supported.',
    ledgerTitle: 'Transaction history',
    colTime: 'Time',
    colKind: 'Type',
    colAmount: 'Amount',
    colBalance: 'Balance after',
    colRef: 'Reference',
    kindTopup: 'Top-up',
    kindPurchase: 'Unlock',
    kindAdjust: 'Adjustment',
    noTransactions: 'No transactions yet.',
    noTools: 'No paid tools yet.',
    signIn: 'Sign in',
    account: 'Account',
    paidBadge: 'Paid',
    freeNotice: 'All tools are currently free (0đ). No payment is collected.',
    dataTitle: 'Personal data',
    dataDesc: 'You may download a copy of your data and delete your account at any time.',
    exportButton: 'Download my data (JSON)',
    deleteTitle: 'Delete account',
    deleteDesc: 'Deleting your account removes your personal details and signs you out everywhere. Transaction history is kept in anonymized form as accounting law requires. Deletion is only possible when your balance is zero.',
    deleteEmailLabel: 'Type your email address to confirm',
    deleteAck: 'I understand that deleting my account cannot be undone.',
    deleteButton: 'Permanently delete account',
    deleteBalanceError: 'Your account cannot be deleted while it still has a balance. Please contact us for a refund first.',
    deleteError: 'The account cannot be deleted right now. Please try again later.',
    deleteConfirmError: 'The email does not match or the confirmation was not checked.',
    legalLinks: 'Terms · Privacy · Security',
  },
  zh: {
    title: '账户',
    notConfigured: '账户系统尚未配置。',
    signOut: '退出登录',
    balance: '余额',
    totalTopup: '累计充值',
    totalSpent: '累计消费',
    unlockedCount: '已解锁工具',
    topupTitle: '充值',
    topupDesc: '选择金额后，按准确的附言转账即可自动到账。',
    amountLabel: '金额 (VND)',
    topupButton: '创建充值订单',
    topupTooMany: '未完成的充值订单过多，请等待旧订单过期或完成付款。',
    topupInvalid: '金额无效。',
    pendingTitle: '待付款的充值订单',
    bankName: '银行',
    bankAccount: '账号',
    bankHolder: '户名',
    transferAmount: '转账金额',
    memo: '转账附言',
    expiresAt: '过期时间',
    bankNote: '请务必填写准确的附言，附言错误需人工核对。',
    toolsTitle: '付费工具',
    toolsDesc: '每个工具只扣费一次，解锁后可永久使用。',
    unlock: '解锁',
    open: '打开工具',
    opened: '已解锁',
    needTopup: '余额不足，无法解锁此工具，请先充值。',
    errorAuth: '登录未完成，请重试。',
    errorTool: '当前无法打开该工具，请稍后再试。',
    errorProvider: '仅支持使用 Google 登录。',
    ledgerTitle: '交易记录',
    colTime: '时间',
    colKind: '类型',
    colAmount: '金额',
    colBalance: '变动后余额',
    colRef: '编号',
    kindTopup: '充值',
    kindPurchase: '解锁',
    kindAdjust: '调整',
    noTransactions: '暂无交易记录。',
    noTools: '暂无付费工具。',
    signIn: '登录',
    account: '账户',
    paidBadge: '付费',
    freeNotice: '目前所有工具均免费（0đ），不会收取任何费用。',
    dataTitle: '个人数据',
    dataDesc: '您可以随时下载数据副本或删除账户。',
    exportButton: '下载我的数据（JSON）',
    deleteTitle: '删除账户',
    deleteDesc: '删除账户将清除您的个人信息并让您在所有设备上退出登录。根据会计规定，交易记录将以匿名形式保留。仅当余额为零时可删除。',
    deleteEmailLabel: '请输入您的邮箱地址以确认',
    deleteAck: '我理解删除账户后无法恢复。',
    deleteButton: '永久删除账户',
    deleteBalanceError: '账户仍有余额，无法删除。请先联系我们办理退款。',
    deleteError: '当前无法删除账户，请稍后再试。',
    deleteConfirmError: '邮箱不匹配，或未勾选确认。',
    legalLinks: '条款 · 隐私 · 信息安全',
  },
};

export function formatVnd(value: number, locale: Locale): string {
  const tag = locale === 'zh' ? 'zh-CN' : locale === 'en' ? 'en-US' : 'vi-VN';
  return new Intl.NumberFormat(tag, { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
}
