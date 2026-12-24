import type { LegalEntity } from './legal';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
  /** Đoạn văn in sau danh sách. */
  closing?: string[];
}

export interface LegalDocument {
  title: string;
  intro: string;
  sections: LegalSection[];
}

/* ------------------------------------------------------------------------- */
/*  CHÍNH SÁCH BẢO MẬT (xử lý dữ liệu cá nhân)                                 */
/* ------------------------------------------------------------------------- */
export function privacyDocument(e: LegalEntity): LegalDocument {
  return {
    title: 'Chính sách bảo mật',
    intro:
      'Chính sách này giải thích chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân của bạn như thế nào khi bạn truy cập website Ravishton và sử dụng tài khoản, công cụ của chúng tôi. Chính sách được xây dựng theo Luật Bảo vệ dữ liệu cá nhân và các văn bản hướng dẫn hiện hành của Việt Nam.',
    sections: [
      {
        heading: '1. Bên kiểm soát dữ liệu',
        paragraphs: [
          `Bên chịu trách nhiệm về dữ liệu cá nhân là ${e.name}, mã số thuế ${e.taxCode}, địa chỉ ${e.address}.`,
          `Mọi yêu cầu về dữ liệu cá nhân gửi tới ${e.privacyEmail}.`,
        ],
      },
      {
        heading: '2. Dữ liệu chúng tôi xử lý',
        items: [
          'Thông tin tài khoản do Google cung cấp khi bạn đăng nhập: địa chỉ email, họ tên, ảnh đại diện và mã định danh tài khoản Google. Chúng tôi không nhận hoặc lưu mật khẩu Google của bạn.',
          'Thông tin tài chính nội bộ: số dư ví, lịch sử nạp tiền (mã đơn, số tiền, thời điểm), lịch sử mở khóa công cụ (mã công cụ, thời điểm, số tiền đã trừ).',
          'Thông tin đối soát thanh toán: mã giao dịch, số tiền và thời điểm nhận được từ đơn vị thanh toán. Chúng tôi không lưu toàn bộ nội dung chuyển khoản và không thu thập thông tin thẻ ngân hàng của bạn.',
          'Thông tin kỹ thuật: địa chỉ IP và trình duyệt khi bạn truy cập. Địa chỉ IP được dùng để xác định quốc gia nhằm chọn ngôn ngữ mặc định (xem mục 4).',
          'Nhật ký bảo mật: các sự kiện như nạp tiền, mở khóa công cụ, xóa tài khoản, được ghi lại để phòng chống gian lận và điều tra sự cố. Nhật ký gắn với mã người dùng nội bộ.',
        ],
      },
      {
        heading: '3. Mục đích và căn cứ xử lý',
        items: [
          'Cung cấp dịch vụ đăng nhập, quản lý tài khoản và trang tài khoản. Căn cứ: thực hiện yêu cầu của bạn và thỏa thuận sử dụng dịch vụ.',
          'Ghi nhận số dư, nạp tiền và mở khóa công cụ. Căn cứ: thực hiện hợp đồng với bạn.',
          'Đối soát thanh toán, lập chứng từ kế toán và thực hiện nghĩa vụ thuế. Căn cứ: nghĩa vụ pháp lý.',
          'Bảo đảm an toàn hệ thống, phòng chống gian lận và ứng phó sự cố bảo mật. Căn cứ: nghĩa vụ bảo đảm an toàn thông tin mạng và lợi ích hợp pháp của chúng tôi.',
          'Xác định ngôn ngữ mặc định theo quốc gia. Căn cứ: lợi ích hợp pháp. Bạn có thể đổi ngôn ngữ bất kỳ lúc nào, và lựa chọn của bạn được ưu tiên.',
        ],
        closing: [
          'Khi bạn đăng nhập bằng Google và tiếp tục sử dụng dịch vụ, bạn đồng ý với Chính sách này. Hệ thống ghi nhận thời điểm và phiên bản bạn chấp nhận. Bạn có quyền rút lại sự đồng ý bằng cách xóa tài khoản (mục 6).',
        ],
      },
      {
        heading: '4. Bên thứ ba và chuyển dữ liệu',
        paragraphs: [
          'Chúng tôi chỉ chia sẻ dữ liệu với các bên sau, và chỉ trong phạm vi cần thiết để vận hành dịch vụ:',
        ],
        items: [
          'Supabase: lưu trữ cơ sở dữ liệu và dịch vụ xác thực. Máy chủ có thể đặt ngoài lãnh thổ Việt Nam tùy vùng bạn chọn khi tạo dự án.',
          'Netlify: lưu trữ và phân phối website.',
          'Google LLC: dịch vụ đăng nhập OAuth. Google xử lý dữ liệu theo chính sách của Google khi bạn đăng nhập.',
          'api.country.is và ipapi.co: nhận địa chỉ IP của bạn để xác định quốc gia. Hai dịch vụ này chỉ dùng để chọn ngôn ngữ mặc định.',
          'Đơn vị thanh toán và ngân hàng: nhận thông tin chuyển khoản để đối soát. Sẽ được cập nhật khi tích hợp cổng thanh toán.',
          'Cơ quan nhà nước có thẩm quyền khi có yêu cầu hợp pháp.',
        ],
      },
      {
        heading: '5. Chuyển dữ liệu ra nước ngoài',
        paragraphs: [
          'Một số nhà cung cấp hạ tầng lưu trữ dữ liệu ngoài Việt Nam. Trong trường hợp này, chúng tôi thực hiện việc chuyển dữ liệu theo quy định của pháp luật Việt Nam về bảo vệ dữ liệu cá nhân, bao gồm lập hồ sơ đánh giá tác động chuyển dữ liệu ra nước ngoài khi pháp luật yêu cầu.',
        ],
      },
      {
        heading: '6. Thời gian lưu trữ và xóa tài khoản',
        items: [
          'Tài khoản và thông tin hồ sơ: lưu đến khi bạn xóa tài khoản.',
          'Chứng từ giao dịch (nạp tiền, mở khóa): lưu theo thời hạn của pháp luật kế toán và thuế. Khi bạn xóa tài khoản, các chứng từ này được giữ lại nhưng bị tách khỏi danh tính của bạn.',
          'Nhật ký bảo mật: lưu trong thời gian cần thiết để điều tra và phòng chống gian lận, và không quá thời hạn mà pháp luật cho phép.',
          `Bạn có thể xóa tài khoản trong trang Tài khoản. Lưu ý: tài khoản chỉ xóa được khi số dư bằng 0. Nếu còn số dư, liên hệ ${e.contactEmail} để được hướng dẫn.`,
        ],
      },
      {
        heading: '7. Quyền của bạn',
        paragraphs: [
          'Theo pháp luật Việt Nam, bạn có quyền: được biết về việc xử lý dữ liệu; đồng ý hoặc rút lại đồng ý; truy cập và nhận bản sao dữ liệu; yêu cầu chỉnh sửa; yêu cầu xóa; yêu cầu hạn chế hoặc phản đối việc xử lý; khiếu nại, khởi kiện và yêu cầu bồi thường khi có vi phạm; và tự bảo vệ quyền dân sự theo quy định của pháp luật.',
          'Bạn có thể tự xuất dữ liệu của mình (định dạng JSON) và tự xóa tài khoản trong trang Tài khoản. Với các yêu cầu khác, gửi email tới ' + e.privacyEmail + '. Chúng tôi phản hồi trong thời hạn pháp luật quy định. Một số quyền có thể bị giới hạn khi pháp luật yêu cầu chúng tôi lưu giữ dữ liệu, ví dụ chứng từ kế toán.',
        ],
      },
      {
        heading: '8. Dữ liệu trên trình duyệt (cookie và bộ nhớ cục bộ)',
        items: [
          'Cookie phiên đăng nhập của Supabase: cần thiết để giữ bạn đăng nhập và bảo vệ phiên làm việc.',
          'Cookie ravishton-locale: lưu ngôn ngữ bạn chọn, để giữ lựa chọn giữa các lần truy cập.',
          'Bộ nhớ cục bộ (localStorage): lưu chế độ sáng/tối, tùy chọn hiệu ứng theo mùa và ngôn ngữ. Các giá trị này chỉ nằm trên thiết bị của bạn.',
          'Chúng tôi không dùng cookie quảng cáo hay cookie theo dõi của bên thứ ba trên website.',
        ],
      },
      {
        heading: '9. Trẻ em',
        paragraphs: [
          'Dịch vụ không hướng tới trẻ em dưới 16 tuổi. Việc xử lý dữ liệu của trẻ em dưới 16 tuổi cần có sự đồng ý của cha mẹ hoặc người giám hộ. Nếu bạn phát hiện trẻ em đã cung cấp dữ liệu cho chúng tôi mà không có sự đồng ý đó, vui lòng liên hệ để chúng tôi xóa dữ liệu.',
        ],
      },
      {
        heading: '10. Bảo mật',
        paragraphs: [
          'Chúng tôi áp dụng các biện pháp kỹ thuật và tổ chức để bảo vệ dữ liệu, được mô tả chi tiết tại Chính sách an toàn thông tin.',
        ],
      },
      {
        heading: '11. Thay đổi chính sách',
        paragraphs: [
          'Khi chính sách thay đổi, chúng tôi cập nhật phiên bản và ngày hiệu lực trên trang này. Với thay đổi quan trọng, chúng tôi thông báo trên website trước khi thay đổi có hiệu lực.',
        ],
      },
      {
        heading: '12. Liên hệ',
        paragraphs: [
          `${e.name}. Email về dữ liệu cá nhân: ${e.privacyEmail}. Email chung: ${e.contactEmail}.`,
        ],
      },
    ],
  };
}

/* ------------------------------------------------------------------------- */
/*  ĐIỀU KHOẢN SỬ DỤNG                                                         */
/* ------------------------------------------------------------------------- */
export function termsDocument(e: LegalEntity): LegalDocument {
  return {
    title: 'Điều khoản sử dụng',
    intro:
      'Vui lòng đọc kỹ các điều khoản sau trước khi sử dụng website và các công cụ của Ravishton. Việc đăng nhập hoặc tiếp tục sử dụng dịch vụ đồng nghĩa với việc bạn chấp nhận các điều khoản này. Điều khoản được lập dưới dạng điện tử theo Luật Giao dịch điện tử và có giá trị như văn bản giấy.',
    sections: [
      {
        heading: '1. Đơn vị cung cấp',
        paragraphs: [
          `Website và dịch vụ được cung cấp bởi ${e.name}, mã số thuế ${e.taxCode}, địa chỉ ${e.address}, liên hệ ${e.contactEmail}.`,
        ],
      },
      {
        heading: '2. Mô tả dịch vụ',
        paragraphs: [
          'Ravishton giới thiệu và cung cấp các công cụ web và dự án mã nguồn mở. Một số tính năng yêu cầu đăng nhập bằng tài khoản Google, gồm trang tài khoản và các công cụ được mở khóa qua tài khoản.',
          'Hiện tại tất cả công cụ đều miễn phí (0đ). Tính năng nạp tiền và công cụ trả phí chưa được kích hoạt để thu tiền. Khi Ravishton bắt đầu thu phí, chúng tôi sẽ thông báo trước trên website, và Điều khoản thanh toán riêng sẽ được áp dụng. Cho đến lúc đó, không có khoản thanh toán nào được thu từ bạn.',
        ],
      },
      {
        heading: '3. Tài khoản',
        items: [
          'Chỉ hỗ trợ đăng nhập bằng tài khoản Google. Bạn chịu trách nhiệm bảo mật tài khoản Google của mình và mọi hoạt động thực hiện qua tài khoản đó.',
          'Bạn cần cung cấp thông tin chính xác và thông báo cho chúng tôi nếu phát hiện truy cập trái phép.',
          'Người dưới 18 tuổi chỉ được sử dụng dịch vụ khi có sự đồng ý của cha mẹ hoặc người giám hộ.',
          'Bạn có thể xóa tài khoản bất kỳ lúc nào, theo quy định trong Chính sách bảo mật.',
        ],
      },
      {
        heading: '4. Hành vi bị cấm',
        paragraphs: ['Khi sử dụng dịch vụ, bạn không được:'],
        items: [
          'Vi phạm pháp luật Việt Nam hoặc quyền của người khác, bao gồm quyền sở hữu trí tuệ và quyền riêng tư.',
          'Phát tán mã độc, tìm cách vượt qua cơ chế bảo mật, dò quét lỗ hổng, hoặc tấn công từ chối dịch vụ đối với hệ thống của Ravishton hoặc bên khác.',
          'Thử đăng nhập dồn dập, khai thác hoặc gọi trực tiếp các địa chỉ kỹ thuật (API, webhook) ngoài mục đích sử dụng bình thường.',
          'Dùng công cụ kiểm thử tải (ví dụ TrafficGenX) để tạo lưu lượng vào hệ thống mà bạn không sở hữu hoặc không có sự cho phép rõ ràng của chủ sở hữu.',
          'Thu thập dữ liệu cá nhân của người khác từ dịch vụ, hoặc giả mạo danh tính Ravishton, đơn vị hoặc cá nhân khác.',
          'Dùng công cụ để tạo hoặc phát tán nội dung vi phạm pháp luật, lừa đảo hoặc xúc phạm người khác.',
        ],
      },
      {
        heading: '5. Sở hữu trí tuệ',
        paragraphs: [
          'Nội dung, thiết kế và thương hiệu trên website thuộc quyền của Ravishton hoặc bên cấp phép. Mỗi dự án mã nguồn mở được phân phối theo giấy phép ghi trong dự án đó. Bạn chỉ được sử dụng theo giấy phép đó.',
        ],
      },
      {
        heading: '6. Công cụ và giới hạn bảo đảm',
        paragraphs: [
          'Các công cụ được cung cấp trên cơ sở hiện trạng (as is). Chúng tôi nỗ lực duy trì dịch vụ ổn định nhưng không cam kết dịch vụ luôn hoạt động liên tục, không có lỗi hoặc đáp ứng mọi mục đích cụ thể của bạn.',
          'Trong phạm vi pháp luật cho phép, Ravishton không chịu trách nhiệm đối với thiệt hại gián tiếp phát sinh từ việc sử dụng hoặc không thể sử dụng dịch vụ. Điều khoản này không loại trừ hoặc hạn chế các quyền mà pháp luật bảo vệ người tiêu dùng không cho phép loại trừ.',
        ],
      },
      {
        heading: '7. Thanh toán (áp dụng khi thu phí)',
        paragraphs: [
          'Khi công cụ trả phí được mở, giá sẽ hiển thị bằng đồng Việt Nam trước khi bạn xác nhận. Điều kiện thanh toán, hoàn tiền, hóa đơn và thuế sẽ được quy định trong thông báo cập nhật trước khi thu phí. Quyền của người tiêu dùng về hoàn tiền và cung cấp thông tin theo Luật Bảo vệ quyền lợi người tiêu dùng luôn được tôn trọng.',
        ],
      },
      {
        heading: '8. Tạm khóa và chấm dứt',
        paragraphs: [
          'Chúng tôi có thể tạm khóa hoặc chấm dứt tài khoản nếu bạn vi phạm điều khoản này hoặc pháp luật, sau khi thông báo khi điều đó là khả thi. Bạn có thể chấm dứt sử dụng bất kỳ lúc nào bằng cách xóa tài khoản.',
        ],
      },
      {
        heading: '9. Thay đổi điều khoản',
        paragraphs: [
          'Chúng tôi có thể cập nhật điều khoản. Thay đổi quan trọng được thông báo trên website trước khi có hiệu lực. Nếu bạn không đồng ý với thay đổi, hãy ngừng sử dụng dịch vụ và xóa tài khoản.',
        ],
      },
      {
        heading: '10. Luật áp dụng và giải quyết tranh chấp',
        paragraphs: [
          'Điều khoản này được điều chỉnh bởi pháp luật Việt Nam. Các bên ưu tiên thương lượng để giải quyết tranh chấp. Nếu không thương lượng được, tranh chấp được đưa ra Tòa án có thẩm quyền theo quy định của pháp luật tố tụng.',
        ],
      },
      {
        heading: '11. Liên hệ',
        paragraphs: [`${e.name} – ${e.contactEmail}`],
      },
    ],
  };
}

/* ------------------------------------------------------------------------- */
/*  CHÍNH SÁCH AN TOÀN THÔNG TIN                                               */
/* ------------------------------------------------------------------------- */
export function securityDocument(e: LegalEntity): LegalDocument {
  return {
    title: 'Chính sách an toàn thông tin',
    intro:
      'Trang này mô tả các biện pháp bảo vệ hệ thống và dữ liệu của bạn, cách bạn có thể tự bảo vệ tài khoản, và cách báo cáo lỗ hổng bảo mật cho chúng tôi. Mô tả chỉ nêu những biện pháp thực tế đang áp dụng.',
    sections: [
      {
        heading: '1. Biện pháp kỹ thuật đang áp dụng',
        items: [
          'Kết nối được mã hóa bằng HTTPS, có HSTS để trình duyệt chỉ kết nối an toàn.',
          'Đăng nhập chỉ qua Google (OAuth với PKCE). Chúng tôi không lưu mật khẩu người dùng.',
          'Bảo vệ dữ liệu ở tầng cơ sở dữ liệu: Row Level Security trên mọi bảng. Mỗi người chỉ đọc được dữ liệu của chính mình.',
          'Người dùng không thể tự sửa số dư, email hay nhà cung cấp đăng nhập. Mọi thay đổi số dư đi qua các hàm có kiểm tra và đều được ghi lại thành giao dịch.',
          'Khóa có quyền cao (service role) chỉ tồn tại ở máy chủ, không đưa ra trình duyệt và không được lưu trong mã nguồn.',
          'Webhook thanh toán xác minh chữ ký HMAC-SHA256 với so sánh an toàn (timingSafeEqual), từ chối yêu cầu quá 5 phút (chống phát lại) và giới hạn kích thước dữ liệu.',
          'Giao dịch được khóa để tránh trừ tiền hai lần khi có yêu cầu đồng thời. Giao dịch trùng mã được bỏ qua.',
          'Giới hạn tần suất tạo đơn thanh toán để chống lạm dụng.',
          'Chuyển hướng sau đăng nhập chỉ cho phép đường dẫn nội bộ, chống lợi dụng để chuyển người dùng sang website độc hại.',
          'Header bảo mật: X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy. Trang tài khoản không được lưu trong bộ nhớ đệm.',
          'Bí mật cấu hình được lưu trong biến môi trường, không đưa vào mã nguồn và không được commit lên kho mã.',
          'Dữ liệu của người dùng không bị dùng cho quảng cáo, và không bán cho bên thứ ba.',
        ],
      },
      {
        heading: '2. Biện pháp tổ chức',
        paragraphs: [
          'Chúng tôi cam kết nguyên tắc tối thiểu quyền truy cập: chỉ người có nhiệm vụ mới được tiếp cận dữ liệu cá nhân, và việc truy cập được ghi nhận. Tài khoản quản trị được bảo vệ bằng xác thực nhiều lớp.',
          'Chúng tôi chỉ thu thập dữ liệu cần thiết cho mục đích đã nêu trong Chính sách bảo mật.',
        ],
      },
      {
        heading: '3. Cách bảo vệ tài khoản của bạn',
        items: [
          'Bật xác minh hai bước (2-Step Verification) trong tài khoản Google của bạn.',
          'Kiểm tra định kỳ các ứng dụng có quyền truy cập tài khoản Google của bạn, và thu hồi quyền của ứng dụng không còn dùng.',
          'Không chia sẻ liên kết đăng nhập hoặc phiên làm việc với người khác.',
          'Cảnh giác với tin nhắn, email hoặc trang web giả mạo Ravishton. Ravishton không yêu cầu bạn chuyển tiền sang tài khoản nào khác ngoài thông tin hiển thị trong trang Tài khoản chính thức.',
          'Đăng xuất khỏi thiết bị dùng chung sau khi sử dụng.',
        ],
      },
      {
        heading: '4. Ứng phó sự cố',
        paragraphs: [
          'Khi phát hiện sự cố có thể ảnh hưởng đến dữ liệu cá nhân, chúng tôi khoanh vùng, khắc phục và đánh giá mức độ ảnh hưởng. Chúng tôi thông báo cho cơ quan có thẩm quyền và những người bị ảnh hưởng trong thời hạn mà pháp luật quy định.',
        ],
      },
      {
        heading: '5. Báo cáo lỗ hổng bảo mật',
        paragraphs: [
          `Nếu bạn phát hiện lỗ hổng bảo mật, vui lòng gửi thông tin tới ${e.privacyEmail} với tiêu đề bắt đầu bằng [BẢO MẬT]. Nên bao gồm: mô tả lỗ hổng, các bước tái hiện, ảnh hưởng dự kiến và thông tin liên lạc của bạn.`,
          'Khi báo cáo, bạn vui lòng: không truy cập, sửa đổi hoặc xóa dữ liệu của người khác; không gây gián đoạn dịch vụ; không công bố lỗ hổng trước khi chúng tôi có thời gian khắc phục hợp lý; và chỉ kiểm thử trên tài khoản của chính bạn.',
          'Chúng tôi cố gắng xác nhận đã nhận báo cáo trong vòng 5 ngày làm việc và thông báo tiến độ xử lý. Hiện chúng tôi chưa có chương trình trả thưởng tài chính, nhưng sẽ ghi nhận đóng góp của bạn nếu bạn đồng ý.',
        ],
      },
      {
        heading: '6. Cập nhật',
        paragraphs: [
          'Trang này được cập nhật khi biện pháp bảo mật thay đổi có ý nghĩa. Ngày cập nhật được ghi trên trang.',
        ],
      },
    ],
  };
}
