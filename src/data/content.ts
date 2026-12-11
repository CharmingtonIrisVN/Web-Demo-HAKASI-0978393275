import type {
  Article,
  ArticleCategory,
  ConsultationRecord,
  DealerRequestRecord,
  FaqItem,
  OrderRecord,
  PolicyPage,
  SerialRecord,
  ServiceRequestRecord,
  WarrantyRecord,
} from '../types/hakasi.ts';
import { BUSINESS_INFO, HAKASI_IMAGES } from './catalog.ts';

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  {
    slug: 'kien-thuc-xe-lan-dien',
    name: 'Kiến thức xe lăn điện',
    description: 'Giải thích rõ ràng về cấu tạo, động cơ, phanh điện từ, pin Lithium, ắc quy và bán kính quay đầu.',
    seoTitle: 'Kiến thức xe lăn điện – HAKASI Knowledge Center',
    seoDescription: 'Tổng hợp kiến thức nền tảng về cấu tạo và thông số kỹ thuật xe lăn điện dễ hiểu.',
  },
  {
    slug: 'tu-van-mua-xe-lan-dien',
    name: 'Tư vấn mua xe lăn điện',
    description: 'Hướng dẫn đo đạc kích thước ghế, chiều rộng cửa và lập danh sách tiêu chí trước khi chọn mua.',
    seoTitle: 'Tư vấn mua xe lăn điện – HAKASI',
    seoDescription: 'Các tiêu chí thực tế giúp gia đình chọn mua xe lăn điện phù hợp không gian và ngân sách.',
  },
  {
    slug: 'huong-dan-su-dung',
    name: 'Hướng dẫn sử dụng',
    description: 'Nguyên tắc làm quen Joystick, kiểm tra an toàn trước khi đi và sạc pin đúng cách.',
    seoTitle: 'Hướng dẫn sử dụng xe lăn điện an toàn – HAKASI',
    seoDescription: 'Hướng dẫn thao tác cơ bản, sạc pin và bảo quản xe lăn điện trong sinh hoạt hằng ngày.',
  },
  {
    slug: 'danh-gia-xe-lan-dien',
    name: 'Đánh giá xe lăn điện',
    description: 'Khung tiêu chí đánh giá khách quan các dòng xe lăn điện dựa trên dữ liệu đã xác minh.',
    seoTitle: 'Đánh giá xe lăn điện HAKASI – Trung tâm kiến thức',
    seoDescription: 'Tiêu chí đánh giá minh bạch khi tìm hiểu xe lăn điện HAKASI có phù hợp nhu cầu hay không.',
  },
  {
    slug: 'so-sanh-san-pham',
    name: 'So sánh sản phẩm',
    description: 'Hướng dẫn đối chiếu các dòng xe HKS 06, HKS 03, HKS 02 Plus và HKS 01 Plus theo từng hạng mục.',
    seoTitle: 'So sánh xe lăn điện – HAKASI',
    seoDescription: 'Cách so sánh thông số kỹ thuật xe lăn điện khách quan theo nhu cầu thực tế.',
  },
  {
    slug: 'cham-soc-nguoi-cao-tuoi',
    name: 'Chăm sóc người cao tuổi',
    description: 'Kinh nghiệm sắp xếp lối đi trong nhà và đồng hành cùng ông bà, bố mẹ chủ động di chuyển.',
    seoTitle: 'Chăm sóc người cao tuổi – HAKASI Knowledge Center',
    seoDescription: 'Nội dung tham khảo về thiết kế không gian thân thiện và hỗ trợ người cao tuổi di chuyển tại nhà.',
  },
  {
    slug: 'ho-tro-nguoi-khuyet-tat',
    name: 'Hỗ trợ người khuyết tật vận động',
    description: 'Lưu ý về khả năng chuyển vị trí, tay vịn tháo rời và tư thế ngồi khi dùng xe thường xuyên.',
    seoTitle: 'Hỗ trợ người khuyết tật vận động – HAKASI',
    seoDescription: 'Kiến thức tôn trọng, thực tiễn về thiết bị hỗ trợ vận động cho người khuyết tật.',
  },
  {
    slug: 'ho-tro-sau-tai-bien',
    name: 'Hỗ trợ di chuyển sau tai biến',
    description: 'Những câu hỏi nên trao đổi với bác sĩ và chuyên viên phục hồi chức năng trước khi chọn xe.',
    seoTitle: 'Hỗ trợ di chuyển sau tai biến – Thông tin tham khảo HAKASI',
    seoDescription: 'Checklist chuẩn bị khi tìm hiểu thiết bị hỗ trợ di chuyển cho người sau tai biến/đột quỵ.',
  },
  {
    slug: 'ho-tro-sau-chan-thuong',
    name: 'Hỗ trợ di chuyển sau chấn thương',
    description: 'Lưu ý đo góc gác chân, tựa lưng và tải trọng an toàn sau chấn thương hoặc phẫu thuật.',
    seoTitle: 'Hỗ trợ di chuyển sau chấn thương – HAKASI',
    seoDescription: 'Những tiêu chí cần hỏi bác sĩ điều trị trước khi chọn xe lăn sau chấn thương, phẫu thuật.',
  },
  {
    slug: 'bao-hanh-va-bao-duong',
    name: 'Bảo hành và bảo dưỡng',
    description: 'Hướng dẫn vệ sinh, nhận biết dấu hiệu cần kỹ thuật viên kiểm tra và quy trình bảo hành.',
    seoTitle: 'Bảo hành và bảo dưỡng xe lăn điện – HAKASI',
    seoDescription: 'Lịch bảo dưỡng định kỳ và hướng dẫn nhận biết cảnh báo an toàn trên xe lăn điện.',
  },
  {
    slug: 'tin-tuc-hakasi',
    name: 'Tin tức HAKASI',
    description: 'Thông báo cập nhật danh mục sản phẩm, tài liệu hướng dẫn và hợp tác đại lý từ HAKASI.',
    seoTitle: 'Tin tức HAKASI – Smart Mobility & Healthcare',
    seoDescription: 'Cập nhật thông tin chính thức từ Hộ kinh doanh thiết bị y tế HAKASI.',
  },
];

export const ARTICLES: Article[] = [
  {
    id: 'art-1',
    slug: 'huong-dan-chon-mua-xe-lan-dien-theo-khong-gian-nha',
    title: '7 tiêu chí đo đạc thực tế trước khi chọn mua xe lăn điện cho gia đình',
    metaDescription:
      'Hướng dẫn đo chiều rộng cửa, hành lang, bề rộng ghế ngồi, cốp ô tô và cách đọc tải trọng trước khi chọn mua xe lăn điện.',
    categorySlug: 'tu-van-mua-xe-lan-dien',
    clusterCode: 'Cluster 01',
    authorName: 'Biên tập nội dung HAKASI',
    publishedAt: '2026-11-18',
    updatedAt: '2026-12-05',
    coverImage: HAKASI_IMAGES.hero,
    coverCaption: 'Ảnh minh họa – Đo đạc thông số không gian giúp lựa chọn xe sát nhu cầu thực tế',
    summary:
      'Thay vì chỉ nhìn công suất động cơ hay kiểu dáng, gia đình nên đo sẵn 4 kích thước không gian tại nhà và xác định người thao tác chính trước khi liên hệ báo giá xe lăn điện.',
    status: 'Xuất bản',
    version: 2,
    sources: ['Tài liệu hướng dẫn quy trình tư vấn nội bộ HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Vì sao không nên chọn xe chỉ dựa trên công suất hoặc giá bán?', headingId: 'vi-sao-khong-chon-theo-gia' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Một chiếc xe có kích thước tổng thể quá rộng sẽ không thể đi qua cửa phòng ngủ hoặc phòng vệ sinh, dù thông số động cơ rất ấn tượng. Ngược lại, mẫu xe quá gọn nhưng đệm ngồi hẹp hơn hông người sử dụng sẽ gây khó chịu khi ngồi lâu.',
      },
      { id: 'b3', type: 'h2', text: '4 kích thước bắt buộc cần đo tại nhà', headingId: '4-kich-thuoc-can-do' },
      {
        id: 'b4',
        type: 'list',
        text: 'Checklist thước dây trước khi gọi tư vấn:',
        items: [
          'Chiều rộng thông thủy của khung cửa hẹp nhất (thường là cửa phòng vệ sinh hoặc thang máy).',
          'Chiều rộng hành lang và góc rẽ 90 độ để đối chiếu với bán kính quay đầu.',
          'Chiều cao bậc thềm hoặc độ nghiêng ram dốc ở lối ra sân.',
          'Kích thước khoang cốp ô tô (nếu gia đình có nhu cầu gấp gọn mang theo).',
        ],
      },
      { id: 'b5', type: 'h3', text: 'Ước lượng tải trọng định mức có dự phòng', headingId: 'uoc-luong-tai-trong' },
      {
        id: 'b6',
        type: 'paragraph',
        text: 'Khi đối chiếu tải trọng tối đa theo tài liệu nhà sản xuất, hãy cộng cân nặng người ngồi cùng quần áo, túi đồ hoặc phụ kiện mang theo hằng ngày.',
      },
      { id: 'b7', type: 'note', text: 'Lưu ý: Không có mẫu xe nào phù hợp cho tất cả mọi người. Nếu các thông số của dòng xe bạn quan tâm đang chờ cập nhật, hãy yêu cầu nhân viên cung cấp tài liệu đo thực tế trước khi đặt mua.' },
      { id: 'b8', type: 'product_card', text: 'Tham khảo dòng xe trọng tâm', productSlug: 'hakasi-hks-06' },
      { id: 'b9', type: 'cta', text: 'Bạn đã có số đo cửa và nhu cầu sử dụng? Sử dụng Smart Mobility Finder hoặc gọi 0335 768 888 để được HAKASI hỗ trợ đối chiếu.' },
    ],
  },
  {
    id: 'art-2',
    slug: 'so-sanh-pin-lithium-va-ac-quy-24v-tren-xe-lan-dien',
    title: 'Pin Lithium và ắc quy 24V trên xe lăn điện khác nhau như thế nào?',
    metaDescription:
      'Hiểu rõ khái niệm V, Ah, Wh và sự khác biệt chung về trọng lượng, bảo quản giữa pin Lithium và ắc quy 24V trước khi chọn mua.',
    categorySlug: 'kien-thuc-xe-lan-dien',
    clusterCode: 'Cluster 08',
    authorName: 'Ban kỹ thuật & nội dung HAKASI',
    publishedAt: '2026-11-20',
    coverImage: HAKASI_IMAGES.compact,
    coverCaption: 'Ảnh minh họa – Bộ nguồn thường được bố trí gọn phía dưới khung ghế ngồi',
    summary:
      'Pin Lithium và ắc quy chì-axit là hai nhóm nguồn điện phổ biến trên xe lăn điện. Bài viết giúp bạn đọc đúng ký hiệu V, Ah, Wh mà không nhầm lẫn giữa các con số quảng cáo.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Kiến thức kỹ thuật điện cơ bản về pin Lithium-ion và ắc quy chì-axit'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Cách đọc đúng đơn vị V, Ah và Wh', headingId: 'cach-doc-v-ah-wh' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Chỉ nhìn số Ah chưa đủ để đánh giá tổng năng lượng nếu khác mức điện áp (V). Công thức chuẩn để quy đổi là: Wh = V × Ah. Ví dụ, một khối nguồn 24V – 12Ah tương đương 288Wh theo danh định.',
      },
      { id: 'b3', type: 'h2', text: 'Điểm khác biệt chung cần cân nhắc', headingId: 'diem-khac-biet-chung' },
      {
        id: 'b4',
        type: 'list',
        text: 'Tiêu chí đối chiếu giữa hai công nghệ nguồn:',
        items: [
          'Trọng lượng: Cùng mức năng lượng danh định, pin Lithium thường nhẹ hơn đáng kể so với ắc quy chì-axit, thuận lợi hơn nếu cần tháo rời hoặc nâng xe.',
          'Chi phí đầu tư ban đầu: Phiên bản sử dụng ắc quy thường có chi phí mua mới và thay thế ban đầu thấp hơn tùy nhà cung cấp.',
          'Yêu cầu vận chuyển hàng không: Hầu hết hãng hàng không quy định giới hạn nghiêm ngặt tính theo Wh đối với pin Lithium tháo rời — luôn xác nhận trước trực tiếp với hãng bay.',
        ],
      },
      { id: 'b5', type: 'note', text: 'Quãng đường di chuyển thực tế phụ thuộc vào tải trọng người ngồi, loại mặt đường, nhiệt độ môi trường, tình trạng lốp và độ lão hóa của nguồn điện — không nên xem con số thử nghiệm phòng thí nghiệm là cam kết cố định.' },
      { id: 'b6', type: 'h2', text: 'Nguyên tắc an toàn khi sạc', headingId: 'nguyen-tac-sac' },
      {
        id: 'b7',
        type: 'paragraph',
        text: 'Luôn dùng đúng bộ sạc đi kèm theo loại pin hoặc ắc quy (không dùng lẫn bộ sạc khác chuẩn hóa học). Ngừng sử dụng và liên hệ kỹ thuật nếu phát hiện vỏ pin phồng, rò rỉ hoặc quá nhiệt.',
      },
    ],
  },
  {
    id: 'art-3',
    slug: 'xe-lan-dien-gap-gon-va-luu-y-khi-van-chuyen-o-to',
    title: 'Lưu ý khi chọn xe lăn điện gấp gọn để vận chuyển bằng ô tô',
    metaDescription:
      'Cách kiểm tra kích thước gấp gọn, trọng lượng nâng khi tháo pin và thao tác an toàn tránh kẹt dây khi gấp xe lăn điện.',
    categorySlug: 'tu-van-mua-xe-lan-dien',
    clusterCode: 'Cluster 02',
    authorName: 'Biên tập nội dung HAKASI',
    publishedAt: '2026-11-22',
    coverImage: HAKASI_IMAGES.folded,
    coverCaption: 'Ảnh minh họa trạng thái gấp gọn đứng giúp dễ ước lượng diện tích cất giữ',
    summary:
      'Gấp gọn được thôi là chưa đủ — hãy kiểm tra xem người chăm sóc trong gia đình có nâng được trọng lượng thực tế của xe lên miệng cốp ô tô một cách an toàn hay không.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Hướng dẫn kiểm tra vận chuyển an toàn HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Phân biệt tổng trọng lượng và trọng lượng khi tháo pin', headingId: 'phan-biet-trong-luong' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Nếu bộ pin được thiết kế tháo rời, việc nhấc riêng pin trước giúp giảm đáng kể khối lượng cần nâng trong một lần. Hãy kiểm tra cả hai thông số này trong bảng kỹ thuật sản phẩm.',
      },
      { id: 'b3', type: 'h2', text: '3 lưu ý an toàn khi đặt xe vào cốp', headingId: 'luu-y-dat-cop' },
      {
        id: 'b4',
        type: 'list',
        text: 'Tránh hư hỏng cụm điện tử khi di chuyển xa:',
        items: [
          'Tắt nguồn hoàn toàn và bảo vệ cụm Joystick khỏi va đập với hành lý cứng.',
          'Chèn cố định bánh xe để khung không trượt va đập khi ô tô phanh.',
          'Không đặt vật nặng đè trực tiếp lên thanh tựa lưng, dây cáp hoặc hộp pin.',
        ],
      },
      { id: 'b5', type: 'product_card', text: 'Xem thông tin dòng sản phẩm HAKASI HKS 01 Plus', productSlug: 'hakasi-hks-01-plus' },
    ],
  },
  {
    id: 'art-4',
    slug: 'dong-co-xe-lan-dien-250w-500w-va-phanh-dien-tu',
    title: 'Hiểu đúng về động cơ 250W / 500W và phanh điện từ trên xe lăn điện',
    metaDescription:
      'Giải thích sự khác biệt giữa công suất mỗi động cơ và tổng công suất định mức, cùng nguyên lý cơ bản của phanh điện từ.',
    categorySlug: 'kien-thuc-xe-lan-dien',
    clusterCode: 'Cluster 08',
    authorName: 'Ban kỹ thuật & nội dung HAKASI',
    publishedAt: '2026-11-24',
    coverImage: HAKASI_IMAGES.allTerrain,
    coverCaption: 'Ảnh minh họa – Hệ dẫn động hai động cơ gắn trực tiếp ở cụm bánh sau',
    summary:
      'Khi đọc mô tả "xe lăn điện 250W" hay "500W", người mua cần hỏi rõ đó là công suất của một động cơ hay tổng công suất cả hai động cơ.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Tài liệu thuật ngữ kỹ thuật HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Công suất từng động cơ vs Tổng công suất định mức', headingId: 'cong-suat-dong-co' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Nhiều mẫu xe lăn điện dùng cấu hình 2 động cơ độc lập ở hai bánh sau. Ví dụ, mỗi động cơ 250W sẽ cho tổng công suất định mức là 500W. Vì vậy, khi so sánh hai mẫu xe khác nhau, luôn đối chiếu cùng một quy chuẩn.',
      },
      { id: 'b3', type: 'h2', text: 'Phanh điện từ hoạt động ra sao?', headingId: 'phanh-dien-tu' },
      {
        id: 'b4',
        type: 'paragraph',
        text: 'Ở chế độ chạy điện (đã gài ly hợp), khi người dùng nhả cần điều khiển Joystick về vị trí trung tâm, phanh điện từ sẽ tự động kích hoạt để giữ trục bánh đứng yên. Nếu chuyển sang chế độ đẩy tay (nhả ly hợp), phanh điện từ tạm ngắt nên không bao giờ được nhả ly hợp khi xe đang đỗ trên dốc.',
      },
      { id: 'b5', type: 'note', text: 'Cảnh báo kỹ thuật: Không tự ý tháo rời hoặc chỉnh cơ cấu phanh điện từ. Nếu cảm thấy xe trôi khi đã nhả Joystick, hãy ngừng sử dụng và liên hệ kỹ thuật viên HAKASI qua 0335 768 888.' },
    ],
  },
  {
    id: 'art-5',
    slug: 'sap-xep-nha-cua-cho-nguoi-cao-tuoi-di-chuyen-an-toan',
    title: 'Cách sắp xếp không gian nhà thân thiện cho người cao tuổi dùng xe lăn điện',
    metaDescription:
      'Gợi ý dọn gọn lối đi, xử lý thảm trơn, gờ cửa nhỏ và bố trí góc sạc khô ráo giúp ông bà, bố mẹ tự chủ di chuyển trong nhà.',
    categorySlug: 'cham-soc-nguoi-cao-tuoi',
    clusterCode: 'Cluster 03',
    authorName: 'Biên tập nội dung HAKASI',
    publishedAt: '2026-11-26',
    coverImage: HAKASI_IMAGES.lifestyle,
    coverCaption: 'Ảnh minh họa – Lối đi thông thoáng, đủ ánh sáng giúp người cao tuổi di chuyển tự tin hơn',
    summary:
      'Một vài điều chỉnh nhỏ trong cách kê bàn ghế, cố định dây điện sàn và tăng ánh sáng hành lang sẽ nâng cao rõ rệt sự thoải mái và tự lập của người lớn tuổi.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Tài liệu tham khảo an toàn không gian gia đình'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Giữ hành lang thông thoáng và loại bỏ vật cản thấp', headingId: 'hanh-lang-thong-thoang' },
      {
        id: 'b2',
        type: 'list',
        text: 'Các hạng mục dễ thực hiện ngay trong nhà:',
        items: [
          'Cố định dây quạt, dây ổ cắm sát chân tường để bánh trước không vướng.',
          'Loại bỏ hoặc dán chống trượt mép thảm chùi chân dễ cuộn.',
          'Bổ sung thanh ram vát thấp tại các gờ chuyển sàn nếu cần thiết.',
          'Đảm bảo ánh sáng đều tại hành lang, ngưỡng cửa và khu vực quay xe.',
        ],
      },
      { id: 'b3', type: 'h2', text: 'Bố trí điểm sạc thuận tiện trong tầm tay', headingId: 'bo-tri-diem-sac' },
      {
        id: 'b4',
        type: 'paragraph',
        text: 'Ổ cắm sạc nên đặt ở độ cao vừa tầm ngồi để người cao tuổi hoặc người chăm sóc không phải cúi sâu, giữ khu vực xung quanh khô ráo và thoáng mát.',
      },
    ],
  },
  {
    id: 'art-6',
    slug: 'luu-y-khi-chon-thiet-bi-ho-tro-di-chuyen-sau-tai-bien',
    title: 'Những câu hỏi cần trao đổi với bác sĩ khi chọn xe lăn cho người sau tai biến',
    metaDescription:
      'Danh sách tiêu chí tham khảo về tay điều khiển, nâng đỡ thân mình và chuyển đổi chế độ đẩy tay cho người sau tai biến/đột quỵ.',
    categorySlug: 'ho-tro-sau-tai-bien',
    clusterCode: 'Cluster 05',
    authorName: 'Biên tập nội dung HAKASI',
    reviewerName: 'Khuyến nghị kiểm duyệt bởi chuyên viên phục hồi chức năng',
    publishedAt: '2026-11-28',
    coverImage: HAKASI_IMAGES.reclining,
    coverCaption: 'Ảnh minh họa – Nội dung chỉ mang tính tham khảo, không thay thế tư vấn y khoa',
    summary:
      'Trước khi mua xe lăn điện cho người thân sau đột quỵ, gia đình nên ghi lại các câu hỏi trọng tâm dưới đây để bác sĩ hoặc chuyên viên phục hồi chức năng đánh giá trực tiếp.',
    requiresMedicalDisclaimer: true,
    status: 'Xuất bản',
    version: 1,
    sources: ['Khuyến cáo an toàn biên tập nội dung y tế HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Xe lăn điện có phải là thiết bị điều trị sau tai biến không?', headingId: 'khong-phai-thiet-bi-dieu-tri' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Không. Xe lăn điện là phương tiện hỗ trợ di chuyển trong sinh hoạt hằng ngày, không có tác dụng điều trị bệnh, phục hồi chức năng hay thay thế phác đồ tập luyện của nhân viên y tế.',
      },
      { id: 'b3', type: 'h2', text: '4 câu hỏi quan trọng nên hỏi chuyên viên y tế', headingId: '4-cau-hoi-hoi-bac-si' },
      {
        id: 'b4',
        type: 'list',
        text: 'Chuẩn bị trước buổi tái khám:',
        items: [
          'Người bệnh hiện có đủ khả năng phối hợp tay, thị trường nhìn và phản xạ để tự điều khiển cần Joystick hay nên dùng chế độ người thân đẩy hỗ trợ?',
          'Bên tay nào phù hợp nhất để đặt bộ điều khiển?',
          'Mức độ nâng đỡ lưng, đầu cổ và đệm ngồi cần thiết trong mỗi lần ngồi là gì?',
          'Thời gian ngồi tối đa mỗi đợt được khuyến nghị để hạn chế mệt mỏi hoặc tỳ đè?',
        ],
      },
      { id: 'b5', type: 'cta', text: 'Sau khi có khuyến nghị từ chuyên viên y tế về kích thước và tính năng cần thiết, hãy gọi 0335 768 888 để HAKASI đối chiếu thông số sản phẩm.' },
    ],
  },
  {
    id: 'art-7',
    slug: 'tieu-chi-chon-xe-ho-tro-nguoi-khuyet-tat-van-dong',
    title: 'Tiêu chí chọn phương tiện hỗ trợ di chuyển chủ động cho người khuyết tật vận động',
    metaDescription:
      'Tổng quan các yếu tố thực tiễn: tay vịn lật/tháo rời, chỗ để chân linh hoạt, kích thước ghế và bán kính quay đầu.',
    categorySlug: 'ho-tro-nguoi-khuyet-tat',
    clusterCode: 'Cluster 04',
    authorName: 'Biên tập nội dung HAKASI',
    reviewerName: 'Nội dung tham khảo – Khuyến nghị tham vấn chuyên viên khi cần',
    publishedAt: '2026-11-30',
    coverImage: HAKASI_IMAGES.hero,
    coverCaption: 'Ảnh minh họa – Chú trọng khả năng chuyển vị trí và sự tự chủ hằng ngày',
    summary:
      'Mỗi người sử dụng có vóc dáng, nhịp sinh hoạt và môi trường đi lại khác nhau. Tập trung vào khả năng chuyển vị trí và thông số đo chính xác giúp thiết bị phục vụ lâu dài.',
    requiresMedicalDisclaimer: true,
    status: 'Xuất bản',
    version: 1,
    sources: ['Tài liệu hướng dẫn ngôn ngữ tôn trọng & tư vấn HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Ưu tiên cơ cấu hỗ trợ chuyển vị trí', headingId: 'co-cau-chuyen-vi-tri' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Tay vịn có thể lật lên hoặc tháo rời cùng bàn để chân xoay gọn giúp thao tác di chuyển giữa xe, giường, ghế làm việc hoặc ghế ô tô thuận tiện và giảm vướng víu.',
      },
      { id: 'b3', type: 'h2', text: 'Kiểm tra chiều cao ghế so với bàn làm việc', headingId: 'chieu-cao-ghe-ban' },
      {
        id: 'b4',
        type: 'paragraph',
        text: 'Đo khoảng trống gầm bàn ăn, bàn làm việc và chiều cao tay vịn để người dùng có thể tiến sát mặt bàn thoải mái trong sinh hoạt hằng ngày.',
      },
    ],
  },
  {
    id: 'art-8',
    slug: 'ho-tro-di-chuyen-sau-chan-thuong-va-phau-thuat',
    title: 'Lưu ý lựa chọn xe lăn hỗ trợ di chuyển sau chấn thương hoặc phẫu thuật',
    metaDescription:
      'Hướng dẫn kiểm tra góc gác chân, tải trọng dự phòng và các khuyến nghị tham khảo bác sĩ sau chấn thương chân, khớp háng hoặc cột sống.',
    categorySlug: 'ho-tro-sau-chan-thuong',
    clusterCode: 'Cluster 06',
    authorName: 'Biên tập nội dung HAKASI',
    reviewerName: 'Khuyến nghị kiểm duyệt bởi bác sĩ / vật lý trị liệu',
    publishedAt: '2026-12-01',
    coverImage: HAKASI_IMAGES.allTerrain,
    coverCaption: 'Ảnh minh họa – Kiểm tra cơ cấu chỗ để chân và tựa lưng theo chỉ định chuyên môn',
    summary:
      'Với người đang trong giai đoạn sau phẫu thuật khớp háng, cột sống hoặc gãy chân, tư thế ngồi đúng giới hạn góc gập theo hướng dẫn của bác sĩ là ưu tiên hàng đầu.',
    requiresMedicalDisclaimer: true,
    status: 'Xuất bản',
    version: 1,
    sources: ['Khuyến cáo an toàn biên tập nội dung y tế HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Tuân thủ giới hạn tư thế từ bác sĩ điều trị', headingId: 'tuan-thu-gioi-han-tu-the' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Trước khi chọn loại gác chân cố định hay nâng chân, hoặc tựa lưng thẳng hay ngả, hãy xác nhận rõ với bác sĩ điều trị về tư thế được phép ngồi và các động tác cần tránh.',
      },
      { id: 'b3', type: 'h2', text: 'Tính đủ khoảng không cho chân đang bó bột hoặc đeo nẹp', headingId: 'khoang-khong-nep' },
      {
        id: 'b4',
        type: 'paragraph',
        text: 'Chân đang nâng duỗi sẽ làm tăng tổng chiều dài xe và tăng bán kính quay đầu khi rẽ qua cửa hẹp hoặc đi vào thang máy.',
      },
    ],
  },
  {
    id: 'art-9',
    slug: 'xe-lan-dien-gia-bao-nhieu-yeu-to-anh-huong',
    title: 'Xe lăn điện giá bao nhiêu? Các yếu tố kỹ thuật ảnh hưởng đến chi phí',
    metaDescription:
      'Phân tích các yếu tố cấu thành giá xe lăn điện: chất liệu khung, pin Lithium hay ắc quy, cấu hình động cơ, tiện ích và chính sách hậu mãi.',
    categorySlug: 'tu-van-mua-xe-lan-dien',
    clusterCode: 'Cluster 07',
    authorName: 'Biên tập nội dung HAKASI',
    publishedAt: '2026-12-02',
    coverImage: HAKASI_IMAGES.reclining,
    coverCaption: 'Ảnh minh họa – Đối chiếu rõ cấu hình đi kèm khi so sánh báo giá giữa các mẫu xe',
    summary:
      'Giá xe lăn điện trên thị trường có sự chênh lệch theo chất liệu khung, công nghệ pin, phụ kiện đi kèm và chế độ bảo hành. Xem cách đọc báo giá minh bạch.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Biên tập minh bạch giá bán HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: '5 yếu tố chính tạo nên mức chênh lệch giá', headingId: '5-yeu-to-gia' },
      {
        id: 'b2',
        type: 'list',
        text: 'Khi nhận báo giá từ bất kỳ đơn vị nào, hãy kiểm tra rõ:',
        items: [
          'Loại nguồn điện đi kèm: pin Lithium hay ắc quy và dung lượng (Ah / Wh) cụ thể.',
          'Chất liệu khung và cơ cấu gấp gọn.',
          'Cấu hình động cơ, bộ điều khiển và hệ thống phanh.',
          'Các tùy chọn ghế ngồi, tựa lưng, tay vịn và chỗ để chân.',
          'Phạm vi bảo hành từng bộ phận (khung, động cơ, bộ điều khiển, pin) và chi phí vận chuyển.',
        ],
      },
      { id: 'b3', type: 'product_card', text: 'Liên hệ nhận báo giá HAKASI HKS 03', productSlug: 'hakasi-hks-03' },
    ],
  },
  {
    id: 'art-10',
    slug: 'tong-quan-cac-dong-xe-lan-dien-hakasi',
    title: 'Tổng quan 6 dòng xe lăn điện chính thức của HAKASI: HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02 & HKS 01',
    metaDescription:
      'Giới thiệu danh mục 6 dòng xe lăn điện HAKASI chính thức, cách đối chiếu thông số từ Catalogue kỹ thuật và kênh liên hệ tư vấn trực tiếp.',
    categorySlug: 'danh-gia-xe-lan-dien',
    clusterCode: 'Cluster 09',
    authorName: 'Hộ kinh doanh thiết bị y tế HAKASI',
    publishedAt: '2026-12-03',
    coverImage: HAKASI_IMAGES.hero,
    coverCaption: 'Ảnh sản phẩm chính thức – Danh mục 6 dòng xe lăn điện do HAKASI cung cấp',
    summary:
      'Giới thiệu chính thức 6 mã sản phẩm HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02 và HKS 01. Mỗi hạng mục thông số đều hiển thị rõ nguồn Catalogue kỹ thuật hoặc trạng thái chờ xác nhận.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Hộ kinh doanh thiết bị y tế HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Cam kết minh bạch thông tin sản phẩm tại HAKASI', headingId: 'cam-ket-minh-bach' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Trên hệ thống website này, HAKASI không sử dụng thông số ước đoán, không gắn giá 0 đồng và không công bố đánh giá khách hàng giả lập. Mỗi hạng mục thông số đều hiển thị rõ trạng thái xác minh.',
      },
      { id: 'b3', type: 'product_card', text: 'Dòng sản phẩm HKS 06', productSlug: 'hakasi-hks-06' },
      { id: 'b4', type: 'product_card', text: 'Dòng sản phẩm HKS 02 Plus', productSlug: 'hakasi-hks-02-plus' },
    ],
  },
  {
    id: 'art-11',
    slug: 'huong-dan-so-sanh-xe-lan-dien-khach-quan',
    title: 'Cách so sánh thông số các dòng xe lăn điện HAKASI một cách khách quan',
    metaDescription:
      'Hướng dẫn sử dụng bảng HAKASI Compare, bật chế độ lọc điểm khác biệt và tránh bẫy so sánh chỉ theo một thông số đơn lẻ.',
    categorySlug: 'so-sanh-san-pham',
    clusterCode: 'Cluster 09',
    authorName: 'Biên tập nội dung HAKASI',
    publishedAt: '2026-12-04',
    coverImage: HAKASI_IMAGES.compact,
    coverCaption: 'Ảnh minh họa – So sánh đồng thời tối đa 4 mẫu xe trên cùng một bảng',
    summary:
      'Mẫu xe nặng hơn, đắt hơn hoặc công suất lớn hơn không mặc định tốt hơn cho mọi gia đình. Hãy so sánh theo đúng thứ tự ưu tiên sử dụng.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Hướng dẫn sử dụng công cụ HAKASI Compare'],
    blocks: [
      { id: 'b1', type: 'h2', text: 'Đừng mặc định con số lớn hơn là tốt hơn', headingId: 'dung-mac-dinh-lon-hon' },
      {
        id: 'b2',
        type: 'paragraph',
        text: 'Chẳng hạn, ghế rộng hơn nhưng vượt quá độ rộng cửa phòng ngủ sẽ gây bất tiện lớn; hoặc bánh sau lớn giúp đi sân vườn êm hơn nhưng có thể làm tăng trọng lượng khi gấp lên ô tô.',
      },
      { id: 'b3', type: 'h2', text: 'Cách xử lý các dòng thông số "Chưa cập nhật"', headingId: 'xu-ly-chua-cap-nhat' },
      {
        id: 'b4',
        type: 'paragraph',
        text: 'Khi bật nút "Chỉ hiển thị điểm khác biệt" trong HAKASI Compare, hệ thống luôn giữ lại các hàng chưa đủ dữ liệu để người mua không bỏ sót thông tin cần xác nhận trước khi mua.',
      },
    ],
  },
  {
    id: 'art-12',
    slug: 'dau-hieu-can-ngung-su-dung-va-bao-duong-xe-lan-dien',
    title: 'Khi nào cần ngừng sử dụng và đặt lịch kiểm tra kỹ thuật xe lăn điện?',
    metaDescription:
      'Nhận biết sớm các dấu hiệu mất an toàn về phanh, Joystick, pin/ắc quy và quy trình đặt lịch hỗ trợ kỹ thuật tại HAKASI.',
    categorySlug: 'bao-hanh-va-bao-duong',
    clusterCode: 'Cluster 10',
    authorName: 'Ban kỹ thuật & nội dung HAKASI',
    publishedAt: '2026-12-06',
    coverImage: HAKASI_IMAGES.folded,
    coverCaption: 'Ảnh minh họa – Kiểm tra định kỳ giúp vận hành ổn định và an toàn hơn',
    summary:
      'Không tự tháo mở hệ thống điện, phanh hay pin tại nhà. Nắm rõ 5 dấu hiệu cảnh báo quan trọng dưới đây để liên hệ bộ phận kỹ thuật kịp thời.',
    status: 'Xuất bản',
    version: 1,
    sources: ['Quy trình tiếp nhận hỗ trợ kỹ thuật HAKASI'],
    blocks: [
      { id: 'b1', type: 'h2', text: '5 dấu hiệu cần ngừng sử dụng ngay lập tức', headingId: '5-dau-hieu-ngung-su-dung' },
      {
        id: 'b2',
        type: 'list',
        text: 'Hãy tắt nguồn và không tiếp tục vận hành nếu gặp:',
        items: [
          'Xe có biểu hiện tự di chuyển hoặc giật bất thường dù không chạm Joystick.',
          'Phanh không giữ chắc khi đã nhả cần điều khiển ở chế độ chạy điện.',
          'Pin/ắc quy hoặc bộ sạc quá nhiệt, phồng rộp, rò rỉ hoặc có mùi khét.',
          'Dây dẫn bị đứt vỏ, hở lõi đồng hoặc giắc cắm cháy xém.',
          'Khung xe nứt gãy, chốt khóa gấp không vào khớp hoàn toàn.',
        ],
      },
      { id: 'b3', type: 'cta', text: 'Đặt lịch kiểm tra & bảo dưỡng trực tuyến tại mục Bảo hành & kỹ thuật hoặc gọi ngay hotline 0335 768 888.' },
    ],
  },
];

export const SEO_CLUSTERS = [
  { code: 'Cluster 01', name: 'Xe lăn điện (Trụ cột)', pillarUrl: '/xe-lan-dien', keywords: ['xe lăn điện', 'xe lăn chạy điện', 'xe lăn tự động', 'xe lăn điện thông minh', 'xe lăn điện đa năng', 'xe lăn điện cao cấp'] },
  { code: 'Cluster 02', name: 'Xe lăn điện gấp gọn', pillarUrl: '/xe-lan-dien/gap-gon', keywords: ['xe lăn điện gấp gọn', 'xe lăn điện có thể gấp gọn', 'xe dễ vận chuyển', 'xe dùng trong gia đình'] },
  { code: 'Cluster 03', name: 'Người cao tuổi', pillarUrl: '/giai-phap/nguoi-cao-tuoi', keywords: ['xe lăn điện cho người già', 'xe lăn cho bố mẹ', 'xe lăn cho ông bà', 'thiết bị chăm sóc người cao tuổi'] },
  { code: 'Cluster 04', name: 'Người khuyết tật vận động', pillarUrl: '/giai-phap/nguoi-khuyet-tat', keywords: ['xe lăn điện cho người khuyết tật vận động', 'phương tiện hỗ trợ vận động', 'người yếu cơ'] },
  { code: 'Cluster 05', name: 'Hỗ trợ sau tai biến', pillarUrl: '/giai-phap/ho-tro-sau-tai-bien', keywords: ['xe lăn điện cho người tai biến', 'xe lăn sau đột quỵ', 'hỗ trợ di chuyển sau tai biến'] },
  { code: 'Cluster 06', name: 'Hỗ trợ sau chấn thương', pillarUrl: '/giai-phap/ho-tro-sau-chan-thuong', keywords: ['xe lăn sau tai nạn', 'gãy chân', 'sau phẫu thuật chân', 'sau phẫu thuật khớp háng'] },
  { code: 'Cluster 07', name: 'Giá bán & mua hàng', pillarUrl: '/bang-gia-xe-lan-dien', keywords: ['giá xe lăn điện', 'xe lăn điện giá bao nhiêu', 'báo giá xe lăn điện', 'giá xe lăn HAKASI'] },
  { code: 'Cluster 08', name: 'Công nghệ & thông số', pillarUrl: '/kien-thuc/danh-muc/kien-thuc-xe-lan-dien', keywords: ['động cơ 250W và 500W', 'phanh điện từ', 'pin Lithium và ắc quy', 'Joystick', 'bán kính quay đầu'] },
  { code: 'Cluster 09', name: 'Thương hiệu & Model', pillarUrl: '/so-sanh-xe-lan-dien', keywords: ['HAKASI HKS 06', 'HAKASI HKS 03', 'HAKASI HKS 02 Plus', 'HAKASI HKS 01 Plus', 'so sánh các dòng HAKASI'] },
  { code: 'Cluster 10', name: 'Bảo hành & dịch vụ', pillarUrl: '/bao-hanh-ky-thuat', keywords: ['bảo hành xe lăn điện', 'bảo dưỡng xe lăn điện', 'hướng dẫn sạc pin', 'đại lý xe lăn điện'] },
];

export const FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Sản phẩm',
    question: 'Xe lăn điện HAKASI có những dòng nào?',
    answer:
      'Hiện 6 dòng sản phẩm chính thức của HAKASI gồm: HAKASI HKS 06, HAKASI HKS 03, HAKASI HKS 02 Plus, HAKASI HKS 01 Plus, HAKASI HKS 02 và HAKASI HKS 01. Trên trang còn có 3 bản ghi gắn nhãn [DEMO] tách biệt hoàn toàn để kiểm thử bộ lọc và giỏ hàng.',
    visible: true,
  },
  {
    id: 'faq-2',
    category: 'Giá bán',
    question: 'Xe lăn điện giá bao nhiêu?',
    answer:
      'Giá bán chính thức cho 4 model HAKASI đang ở trạng thái chờ doanh nghiệp cập nhật, vì vậy hệ thống hiển thị "Liên hệ báo giá" thay vì đặt giá tạm hoặc giá 0 đồng. Quý khách vui lòng bấm Nhận báo giá hoặc gọi 0335 768 888 để nhận thông tin giá mới nhất.',
    visible: true,
  },
  {
    id: 'faq-3',
    category: 'Tư vấn',
    question: 'Nên chọn xe lăn điện theo tiêu chí nào?',
    answer:
      'Các tiêu chí quan trọng gồm: độ rộng cửa và hành lang hẹp nhất trong nhà, bán kính quay đầu, kích thước ghế ngồi (rộng × sâu), tải trọng định mức có dự phòng, nhu cầu gấp gọn vận chuyển, loại pin/ắc quy và khả năng tự điều khiển cần Joystick.',
    visible: true,
  },
  {
    id: 'faq-4',
    category: 'Kỹ thuật',
    question: 'Xe lăn điện có gấp gọn được không?',
    answer:
      'Nhiều mẫu xe lăn điện trên thị trường hỗ trợ gấp gọn, tuy nhiên cơ cấu gấp, kích thước sau khi gấp và trọng lượng nâng khác nhau tùy model. Vui lòng kiểm tra thông số xác nhận của đúng mã HKS bạn quan tâm trước khi đặt mua.',
    visible: true,
  },
  {
    id: 'faq-5',
    category: 'Pin & Sạc',
    question: 'Xe lăn điện sử dụng pin hay ắc quy?',
    answer:
      'Tùy từng dòng xe và phiên bản, xe lăn điện có thể dùng pin Lithium hoặc ắc quy 24V. Loại nguồn điện chính xác của từng model HAKASI sẽ được hiển thị trong bảng thông số 33 tiêu chí ngay khi hoàn tất xác nhận hồ sơ.',
    visible: true,
  },
  {
    id: 'faq-6',
    category: 'Pin & Sạc',
    question: 'Pin xe lăn điện sử dụng được bao lâu?',
    answer:
      'Thời gian sử dụng và quãng đường mỗi lần sạc phụ thuộc dung lượng (Ah/Wh), tình trạng pin, tải trọng, địa hình và tốc độ chạy. HAKASI không tự đưa ra con số quãng đường cố định khi chưa có tài liệu thử nghiệm xác nhận cho từng model.',
    visible: true,
  },
  {
    id: 'faq-7',
    category: 'Kỹ thuật',
    question: 'Xe lăn điện chịu tải bao nhiêu?',
    answer:
      'Theo Catalogue đối tác cung cấp, cả 6 dòng xe lăn điện HAKASI (HKS 06, HKS 03, HKS 02 Plus, HKS 01 Plus, HKS 02, HKS 01) đều có mức tải trọng tối đa công bố là 120 kg. Nếu tổng tải trọng dự kiến vượt 120 kg, vui lòng liên hệ 0335 768 888 để được tư vấn phương án an toàn.',
    visible: true,
  },
  {
    id: 'faq-8',
    category: 'Sử dụng',
    question: 'Xe lăn điện có thể sử dụng ngoài trời không?',
    answer:
      'Khả năng di chuyển ngoài trời, vượt gờ thấp và giới hạn độ dốc phụ thuộc vào thiết kế bánh xe, khoảng sáng gầm và khuyến cáo của nhà sản xuất cho từng mã xe. Tránh đi qua vùng ngập nước, bùn lầy hoặc dốc vượt giới hạn.',
    visible: true,
  },
  {
    id: 'faq-9',
    category: 'Nhu cầu',
    question: 'Người cao tuổi cần lưu ý gì khi lựa chọn xe lăn điện?',
    answer:
      'Nên ưu tiên bảng điều khiển đơn giản dễ quan sát, mức tốc độ khởi đầu chậm, kích thước ghế vừa vặn và đo sẵn cửa phòng trong nhà. Nên để người cao tuổi tập làm quen ở nơi rộng, bằng phẳng và có người thân đi cùng.',
    visible: true,
  },
  {
    id: 'faq-10',
    category: 'Nhu cầu',
    question: 'Người sau tai biến cần lưu ý gì khi chọn thiết bị hỗ trợ di chuyển?',
    answer:
      'Xe lăn điện chỉ hỗ trợ di chuyển, không có tác dụng điều trị hay phục hồi bệnh lý. Với người sau tai biến/đột quỵ hoặc gặp khó khăn giữ thăng bằng, thị lực và điều khiển, gia đình nên tham khảo bác sĩ hoặc chuyên viên phục hồi chức năng trước khi lựa chọn.',
    visible: true,
  },
  {
    id: 'faq-11',
    category: 'Bảo hành',
    question: 'Xe lăn điện có bảo hành không?',
    answer:
      'HAKASI có bộ phận tiếp nhận tra cứu bảo hành và hỗ trợ kỹ thuật. Thời hạn và phạm vi bảo hành chi tiết cho từng cụm linh kiện (khung, động cơ, bộ điều khiển, pin/ắc quy) đang được chờ doanh nghiệp xác nhận văn bản chính thức và sẽ thông báo rõ trong báo giá.',
    visible: true,
  },
  {
    id: 'faq-12',
    category: 'Giao hàng',
    question: 'Có hỗ trợ giao hàng không?',
    answer:
      'HAKASI hỗ trợ tư vấn phương án giao hàng phù hợp theo khu vực và địa chỉ cụ thể khi xác nhận đơn hàng. Thời gian dự kiến và cước phí sẽ được thông báo minh bạch trước khi khách hàng chốt đặt mua.',
    visible: true,
  },
  {
    id: 'faq-13',
    category: 'Kỹ thuật',
    question: 'Có hỗ trợ kỹ thuật sau khi mua không?',
    answer:
      'Có. Khách hàng có thể gửi yêu cầu kiểm tra, bảo dưỡng trực tuyến tại trang Bảo hành & kỹ thuật hoặc gọi hotline 0335 768 888 để bộ phận phụ trách tiếp nhận và xác nhận lịch hỗ trợ.',
    visible: true,
  },
  {
    id: 'faq-14',
    category: 'Giá bán',
    question: 'Làm thế nào để nhận báo giá?',
    answer:
      'Quý khách có thể nhấn nút "Nhận báo giá" trên bất kỳ thẻ sản phẩm nào (hệ thống sẽ tự điền sẵn tên và mã xe), gửi form tại trang Liên hệ, gửi email tới xelandienhakasi@gmail.com hoặc gọi trực tiếp 0335 768 888.',
    visible: true,
  },
  {
    id: 'faq-15',
    category: 'Hợp tác',
    question: 'Đăng ký làm đại lý HAKASI như thế nào?',
    answer:
      'Đối tác quan tâm có thể gửi đề xuất tại trang Đăng ký đại lý (/dang-ky-dai-ly). Hệ thống sẽ tạo mã yêu cầu để bộ phận phụ trách liên hệ trao đổi trực tiếp về điều kiện và chính sách hợp tác hiện hành.',
    visible: true,
  },
];

export const POLICIES: Record<string, PolicyPage> = {
  'huong-dan-mua-hang': {
    slug: 'huong-dan-mua-hang',
    title: 'Hướng dẫn mua hàng',
    updatedAt: 'Chờ doanh nghiệp xác nhận bản chính thức',
    summary: 'Quy trình tìm hiểu sản phẩm, yêu cầu báo giá và xác nhận đơn hàng minh bạch tại HAKASI.',
    sections: [
      {
        heading: '1. Tìm hiểu & đối chiếu nhu cầu',
        body: [
          'Quý khách tham khảo thông tin các dòng xe tại danh mục Xe lăn điện, sử dụng Smart Mobility Finder hoặc bảng so sánh sản phẩm để tổng hợp tiêu chí về kích thước cửa, tải trọng dự kiến và nhu cầu sử dụng.',
        ],
      },
      {
        heading: '2. Yêu cầu báo giá & xác nhận thông số',
        body: [
          `Với các dòng xe chưa niêm yết giá trực tuyến, vui lòng nhấn "Nhận báo giá", gửi email tới ${BUSINESS_INFO.email} hoặc gọi hotline ${BUSINESS_INFO.hotlineDisplay}. Nhân viên sẽ phản hồi thông số xác nhận, tình trạng tồn kho và giá bán hiện hành.`,
        ],
      },
      {
        heading: '3. Xác nhận đơn hàng & thanh toán',
        body: [
          'Mọi đơn đặt hàng đều ở trạng thái "Chờ nhân viên xác nhận" cho tới khi bộ phận phụ trách kiểm tra tồn kho, thông số kỹ thuật và điều kiện giao nhận thực tế. Hình thức thanh toán (COD, chuyển khoản hoặc đặt cọc) áp dụng theo thỏa thuận được xác nhận.',
        ],
      },
    ],
  },
  'bao-hanh': {
    slug: 'bao-hanh',
    title: 'Chính sách bảo hành & hỗ trợ kỹ thuật',
    updatedAt: 'Chờ doanh nghiệp cung cấp thời hạn chi tiết từng hạng mục',
    summary: 'Khung tiếp nhận bảo hành, tra cứu thông tin và khuyến cáo an toàn kỹ thuật.',
    sections: [
      {
        heading: '1. Thời hạn và phạm vi áp dụng',
        body: [
          'Thời hạn bảo hành cụ thể cho từng bộ phận (khung xe, động cơ, bộ điều khiển Joystick, pin/ắc quy và bộ sạc) chưa được tự động ấn định trên bản demo và sẽ được ghi rõ trên phiếu/hồ sơ bán hàng xác nhận của từng model HAKASI.',
        ],
      },
      {
        heading: '2. Tra cứu & gửi yêu cầu kiểm tra',
        body: [
          `Quý khách có thể tra cứu thông tin tại trang /tra-cuu-bao-hanh (cần mã bảo hành/Serial cùng 4 số cuối điện thoại để bảo vệ quyền riêng tư) hoặc gửi lịch kiểm tra tại /bao-hanh-ky-thuat.`,
          'Lưu ý: Việc tra cứu một mã Serial chỉ phản ánh bản ghi tồn tại trong hệ thống, không thay thế kiểm định kỹ thuật toàn diện.',
        ],
      },
      {
        heading: '3. Lưu ý an toàn bắt buộc',
        body: [
          'Không tự ý tháo mở hệ thống phanh, pin/ắc quy, động cơ hoặc bộ điều khiển. Nếu xe có dấu hiệu tự di chuyển, phanh bất thường, pin phồng hoặc quá nhiệt, vui lòng ngừng sử dụng ngay và liên hệ 0335 768 888.',
        ],
      },
    ],
  },
  'giao-hang': {
    slug: 'giao-hang',
    title: 'Chính sách giao hàng',
    updatedAt: 'Chờ doanh nghiệp xác nhận phạm vi & biểu phí',
    summary: 'Thông tin về xác nhận khu vực giao nhận, phí vận chuyển và kiểm tra khi bàn giao.',
    sections: [
      {
        heading: '1. Phạm vi & cước phí vận chuyển',
        body: [
          'HAKASI hiện chưa công bố cam kết giao hàng toàn quốc hay biểu phí cố định trên bản demo. Phạm vi phục vụ, đơn vị vận chuyển, thời gian dự kiến và cước phí sẽ được thông báo rõ trước khi quý khách xác nhận đơn hàng.',
        ],
      },
      {
        heading: '2. Kiểm tra khi nhận thiết bị',
        body: [
          'Khi nhận hàng, quý khách nên kiểm tra tình trạng thùng/đóng gói, đối chiếu đúng mã sản phẩm, số lượng phụ kiện đi kèm và báo ngay qua hotline 0335 768 888 nếu phát hiện móp méo do vận chuyển.',
        ],
      },
    ],
  },
  'doi-tra': {
    slug: 'doi-tra',
    title: 'Chính sách đổi trả',
    updatedAt: 'Chờ doanh nghiệp xác nhận điều kiện chi tiết',
    summary: 'Nguyên tắc chung về tiếp nhận yêu cầu đổi trả và xử lý sự cố sau bàn giao.',
    sections: [
      {
        heading: '1. Tiếp nhận yêu cầu',
        body: [
          `Điều kiện cụ thể về thời hạn đổi trả, trạng thái thiết bị và chi phí phát sinh sẽ được cập nhật đầy đủ khi ${BUSINESS_INFO.legalName} ban hành văn bản chính thức.`,
          `Mọi phản hồi về giao nhầm mẫu, thiếu phụ kiện hoặc lỗi kỹ thuật khi nhận hàng vui lòng liên hệ trực tiếp ${BUSINESS_INFO.hotlineDisplay} hoặc ${BUSINESS_INFO.email}.`,
        ],
      },
    ],
  },
  'quyen-rieng-tu': {
    slug: 'quyen-rieng-tu',
    title: 'Chính sách quyền riêng tư & bảo vệ dữ liệu',
    updatedAt: '12/2026',
    summary: 'Cách HAKASI thu thập, sử dụng tối thiểu và bảo vệ thông tin liên hệ của khách hàng.',
    sections: [
      {
        heading: '1. Mục đích thu thập thông tin',
        body: [
          'Thông tin khách hàng chủ động cung cấp (họ tên, số điện thoại, email nếu có, khu vực và nội dung cần tư vấn) chỉ được sử dụng để phản hồi yêu cầu tư vấn, gửi báo giá, xử lý đơn hàng, bảo hành hoặc trao đổi hợp tác đại lý.',
          'HAKASI không yêu cầu cung cấp bệnh án, giấy tờ y tế hoặc hồ sơ sức khỏe nhạy cảm trong các biểu mẫu bán hàng thông thường.',
        ],
      },
      {
        heading: '2. Bảo mật & phân quyền truy cập',
        body: [
          'Dữ liệu yêu cầu tư vấn, đơn hàng, bảo hành và đại lý được phân quyền chỉ cho nhân sự quản trị đã xác thực. Thông tin tra cứu công khai được xác minh và che một phần ký tự để hạn chế lộ dữ liệu cá nhân.',
          'Hệ thống không gửi họ tên, số điện thoại, email hay nội dung tư vấn cá nhân sang các công cụ quảng cáo hoặc phân tích hành vi.',
        ],
      },
    ],
  },
  'dieu-khoan': {
    slug: 'dieu-khoan',
    title: 'Điều khoản giao dịch & thông tin pháp lý',
    updatedAt: '12/2026',
    summary: 'Thông tin đơn vị vận hành và nguyên tắc sử dụng nội dung trên website HAKASI.',
    sections: [
      {
        heading: '1. Thông tin đơn vị',
        body: [
          `Đơn vị: ${BUSINESS_INFO.legalName}`,
          `Hotline: ${BUSINESS_INFO.hotlineDisplay} · Email: ${BUSINESS_INFO.email}`,
          'Địa chỉ kinh doanh & mã số thuế: Chờ doanh nghiệp cung cấp và xác minh.',
        ],
      },
      {
        heading: '2. Giới hạn thông tin y tế & bản Demo',
        body: [
          'Nội dung trên website phục vụ mục đích cung cấp thông tin thiết bị hỗ trợ di chuyển, không thay thế tư vấn, chẩn đoán hay chỉ định của bác sĩ hoặc chuyên viên phục hồi chức năng.',
          'Các bản ghi có gắn nhãn [DEMO] là dữ liệu mẫu phục vụ kiểm thử tính năng kỹ thuật của website, không đại diện cho giao dịch thương mại thực tế.',
        ],
      },
    ],
  },
};

export const DEMO_CONSULTATION_SEED: ConsultationRecord[] = [
  { id: 'demo-req-1', code: 'HKS-REQ-2027-90001', type: 'quote', fullName: 'Khách hàng Demo 01', phone: '0900001001', productCode: 'HKS 06', productName: 'HAKASI HKS 06', needGroup: 'Người cao tuổi', province: 'Hà Nội (Demo)', message: 'Cần nhận thông số kích thước cửa và báo giá HKS 06.', consentAccepted: true, source: 'Thẻ sản phẩm', status: 'Mới tiếp nhận', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 01' },
  { id: 'demo-req-2', code: 'HKS-REQ-2027-90002', type: 'consultation', fullName: 'Khách hàng Demo 02', phone: '0900001002', productCode: 'HKS 03', productName: 'HAKASI HKS 03', needGroup: 'Chăm sóc tại nhà', province: 'TP.HCM (Demo)', message: 'Hỏi thêm về phương án giao hàng và bảo hành.', consentAccepted: true, source: 'Trang chủ', status: 'Đang tư vấn', assignedTo: 'Nhân viên Demo A', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 02' },
  { id: 'demo-req-3', code: 'HKS-REQ-2027-90003', type: 'quote', fullName: 'Khách hàng Demo 03', phone: '0900001003', productCode: 'HKS 02 Plus', productName: 'HAKASI HKS 02 Plus', needGroup: 'Người cao tuổi', province: 'Đà Nẵng (Demo)', message: 'Nhờ gửi báo giá HKS 02 Plus.', consentAccepted: true, source: 'Bảng giá', status: 'Xác nhận nhu cầu', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 03' },
  { id: 'demo-req-4', code: 'HKS-REQ-2027-90004', type: 'quote', fullName: 'Khách hàng Demo 04', phone: '0900001004', productCode: 'HKS 01 Plus', productName: 'HAKASI HKS 01 Plus', needGroup: 'Chăm sóc tại nhà', province: 'Hải Phòng (Demo)', message: 'Quan tâm kích thước khi gấp gọn.', consentAccepted: true, source: 'Trang chi tiết', status: 'Đã gửi báo giá', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 04' },
  { id: 'demo-req-5', code: 'HKS-REQ-2027-90005', type: 'consultation', fullName: 'Khách hàng Demo 05', phone: '0900001005', productCode: 'HKS 06', productName: 'HAKASI HKS 06', needGroup: 'Người khuyết tật vận động', province: 'Cần Thơ (Demo)', message: 'Hỏi về tay vịn và chỗ để chân tháo rời.', consentAccepted: true, source: 'So sánh xe', status: 'Khách hàng xác nhận', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 05' },
  { id: 'demo-req-6', code: 'HKS-REQ-2027-90006', type: 'consultation', fullName: 'Khách hàng Demo 06', phone: '0900001006', productCode: 'HKS 03', productName: 'HAKASI HKS 03', needGroup: 'Hỗ trợ sau tai biến', province: 'Nghệ An (Demo)', message: 'Muốn xem tài liệu thông số để hỏi bác sĩ phục hồi chức năng.', consentAccepted: true, source: 'Trang giải pháp', status: 'Mới tiếp nhận', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 06' },
  { id: 'demo-req-7', code: 'HKS-REQ-2027-90007', type: 'quote', fullName: 'Khách hàng Demo 07', phone: '0900001007', productCode: 'DEMO-M1', productName: '[DEMO] Mẫu Kiểm Thử Gấp Gọn M1', needGroup: 'Người cao tuổi', province: 'Bình Dương (Demo)', message: 'Bản ghi mẫu kiểm thử quy trình.', consentAccepted: true, source: 'Mobility Finder', status: 'Chuyển đơn hàng', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 07' },
  { id: 'demo-req-8', code: 'HKS-REQ-2027-90008', type: 'consultation', fullName: 'Khách hàng Demo 08', phone: '0900001008', productCode: 'HKS 02 Plus', productName: 'HAKASI HKS 02 Plus', needGroup: 'Sau tai nạn, chấn thương', province: 'Khánh Hòa (Demo)', message: 'Cần biết chiều cao bàn để chân.', consentAccepted: true, source: 'Kiến thức', status: 'Hoàn thành', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 08' },
  { id: 'demo-req-9', code: 'HKS-REQ-2027-90009', type: 'consultation', fullName: 'Khách hàng Demo 09', phone: '0900001009', productCode: 'HKS 01 Plus', productName: 'HAKASI HKS 01 Plus', needGroup: 'Chăm sóc tại nhà', province: 'Huế (Demo)', message: 'Gia đình đang đo lại cửa nhà.', consentAccepted: true, source: 'Trang chủ', status: 'Tạm hoãn', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 09' },
  { id: 'demo-req-10', code: 'HKS-REQ-2027-90010', type: 'quote', fullName: 'Khách hàng Demo 10', phone: '0900001010', productCode: 'HKS 06', productName: 'HAKASI HKS 06', needGroup: 'Chưa xác định', province: 'Quảng Ninh (Demo)', message: 'Tìm hiểu tham khảo trước.', consentAccepted: true, source: 'Smart Search', status: 'Không thành công', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 10' },
];

export const DEMO_ORDER_SEED: Omit<OrderRecord, 'lookupHash'>[] = [
  { id: 'HKS-ORD-2027-9001', orderCode: 'HKS-ORD-2027-9001', customerName: 'Người nhận Demo 01', phone: '0900001001', shippingAddress: 'Địa chỉ kiểm thử 01 (Demo)', deliveryMethod: 'Xác nhận khi liên hệ', paymentMethod: 'COD', paymentStatus: 'Chờ xác nhận', status: 'Chờ nhân viên xác nhận', itemCount: 1, subtotal: 14500000, shippingFee: 0, totalAmount: 14500000, itemsSummary: '[DEMO] Mẫu Kiểm Thử Gấp Gọn M1 × 1', isDemo: true, createdAtLabel: 'Demo 01' },
  { id: 'HKS-ORD-2027-9002', orderCode: 'HKS-ORD-2027-9002', customerName: 'Người nhận Demo 02', phone: '0900001002', shippingAddress: 'Địa chỉ kiểm thử 02 (Demo)', deliveryMethod: 'Xác nhận khi liên hệ', paymentMethod: 'Chuyển khoản', paymentStatus: 'Đã đặt cọc', status: 'Đã xác nhận', itemCount: 1, subtotal: 9800000, shippingFee: 0, totalAmount: 9800000, itemsSummary: '[DEMO] Mẫu Kiểm Thử Bánh Lớn M2 × 1', isDemo: true, createdAtLabel: 'Demo 02' },
  { id: 'HKS-ORD-2027-9003', orderCode: 'HKS-ORD-2027-9003', customerName: 'Người nhận Demo 03', phone: '0900001003', shippingAddress: 'Địa chỉ kiểm thử 03 (Demo)', deliveryMethod: 'Xác nhận khi liên hệ', paymentMethod: 'COD', paymentStatus: 'Chờ xác nhận', status: 'Đang giao', itemCount: 1, subtotal: 21900000, shippingFee: 0, totalAmount: 21900000, itemsSummary: '[DEMO] Mẫu Kiểm Thử Đa Năng M3 × 1', isDemo: true, createdAtLabel: 'Demo 03' },
  { id: 'HKS-ORD-2027-9004', orderCode: 'HKS-ORD-2027-9004', customerName: 'Người nhận Demo 04', phone: '0900001004', shippingAddress: 'Địa chỉ kiểm thử 04 (Demo)', deliveryMethod: 'Xác nhận khi liên hệ', paymentMethod: 'Chuyển khoản', paymentStatus: 'Đã thanh toán', status: 'Hoàn thành', itemCount: 1, subtotal: 14500000, shippingFee: 0, totalAmount: 14500000, itemsSummary: '[DEMO] Mẫu Kiểm Thử Gấp Gọn M1 × 1', isDemo: true, createdAtLabel: 'Demo 04' },
  { id: 'HKS-ORD-2027-9005', orderCode: 'HKS-ORD-2027-9005', customerName: 'Người nhận Demo 05', phone: '0900001005', shippingAddress: 'Địa chỉ kiểm thử 05 (Demo)', deliveryMethod: 'Xác nhận khi liên hệ', paymentMethod: 'Đặt cọc theo xác nhận', paymentStatus: 'Chưa thanh toán', status: 'Đã hủy', itemCount: 1, subtotal: 9800000, shippingFee: 0, totalAmount: 9800000, itemsSummary: '[DEMO] Mẫu Kiểm Thử Bánh Lớn M2 × 1', isDemo: true, createdAtLabel: 'Demo 05' },
];

export const DEMO_WARRANTY_SEED: Omit<WarrantyRecord, 'lookupHash'>[] = [
  { id: 'demo-w-1', warrantyCode: 'BH-DEMO-2027-01', serialNumber: 'SN-DEMO-M1-0001', modelName: '[DEMO] Mẫu Kiểm Thử Gấp Gọn M1', customerName: 'Khách hàng Demo 01', phone: '0900001001', purchaseDate: '2026-10-01 (Demo)', warrantyExpiry: 'Theo phiếu mẫu Demo', scope: 'Bản ghi mẫu kiểm thử chức năng tra cứu bảo hành (không phải bảo hành thật).', status: 'Đang hiệu lực (Demo)', isDemo: true },
  { id: 'demo-w-2', warrantyCode: 'BH-DEMO-2027-02', serialNumber: 'SN-DEMO-M2-0002', modelName: '[DEMO] Mẫu Kiểm Thử Bánh Lớn M2', customerName: 'Khách hàng Demo 02', phone: '0900001002', purchaseDate: '2026-10-12 (Demo)', warrantyExpiry: 'Theo phiếu mẫu Demo', scope: 'Bản ghi mẫu kiểm thử – khung, động cơ và bộ điều khiển theo điều kiện mẫu.', status: 'Đang hiệu lực (Demo)', isDemo: true },
  { id: 'demo-w-3', warrantyCode: 'BH-DEMO-2027-03', serialNumber: 'SN-DEMO-M3-0003', modelName: '[DEMO] Mẫu Kiểm Thử Đa Năng M3', customerName: 'Khách hàng Demo 03', phone: '0900001003', purchaseDate: '2026-11-01 (Demo)', warrantyExpiry: 'Chờ xác nhận kích hoạt', scope: 'Hồ sơ mẫu kiểm thử trạng thái chờ kích hoạt.', status: 'Chờ kích hoạt', isDemo: true },
  { id: 'demo-w-4', warrantyCode: 'BH-DEMO-2027-04', serialNumber: 'SN-DEMO-M1-0004', modelName: '[DEMO] Mẫu Kiểm Thử Gấp Gọn M1', customerName: 'Khách hàng Demo 04', phone: '0900001004', purchaseDate: '2026-09-15 (Demo)', warrantyExpiry: 'Đang kiểm tra (Demo)', scope: 'Hồ sơ mẫu đang tiếp nhận kiểm tra kỹ thuật.', status: 'Đang tiếp nhận bảo hành', isDemo: true },
  { id: 'demo-w-5', warrantyCode: 'BH-DEMO-2027-05', serialNumber: 'SN-DEMO-M2-0005', modelName: '[DEMO] Mẫu Kiểm Thử Bánh Lớn M2', customerName: 'Khách hàng Demo 05', phone: '0900001005', purchaseDate: '2024-01-10 (Demo)', warrantyExpiry: 'Đã hết hạn (Demo)', scope: 'Hồ sơ mẫu kiểm thử trạng thái hết hạn bảo hành.', status: 'Hết hạn (Demo)', isDemo: true },
];

export const DEMO_SERVICE_SEED: ServiceRequestRecord[] = [
  { id: 'demo-srv-1', code: 'HKS-SRV-2027-901', fullName: 'Khách hàng Demo 01', phone: '0900001001', modelName: '[DEMO] Mẫu Kiểm Thử Gấp Gọn M1', serialNumber: 'SN-DEMO-M1-0001', issueCategory: 'Bánh xe', safetyFlag: false, description: 'Kiểm tra định kỳ độ trơn trục bánh trước (dữ liệu Demo).', area: 'Khu vực Demo', preferredDate: '2026-12-20', status: 'Chờ xác nhận lịch hỗ trợ', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 01' },
  { id: 'demo-srv-2', code: 'HKS-SRV-2027-902', fullName: 'Khách hàng Demo 02', phone: '0900001002', modelName: 'HAKASI HKS 03', issueCategory: 'Hệ thống phanh', safetyFlag: true, description: 'Bản ghi mẫu kiểm thử cờ cảnh báo an toàn phanh.', area: 'Khu vực Demo', preferredDate: '2026-12-21', status: 'Đã liên hệ', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 02' },
];

export const DEMO_DEALER_SEED: DealerRequestRecord[] = [
  { id: 'demo-dlr-1', code: 'HKS-DLR-2027-901', businessName: 'Cửa hàng Thiết bị Y tế Demo 01', contactName: 'Đại diện Demo 01', phone: '0900002001', email: 'demo1@example.invalid', region: 'Miền Bắc (Demo)', productInterest: 'HKS 06, HKS 03', orderVolume: 'Trao đổi trực tiếp', proposal: 'Đề xuất tìm hiểu hợp tác trưng bày mẫu (dữ liệu Demo).', status: 'Mới tiếp nhận', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 01' },
  { id: 'demo-dlr-2', code: 'HKS-DLR-2027-902', businessName: 'Cửa hàng Thiết bị Y tế Demo 02', contactName: 'Đại diện Demo 02', phone: '0900002002', email: 'demo2@example.invalid', region: 'Miền Trung (Demo)', productInterest: 'HKS 02 Plus, HKS 01 Plus', orderVolume: 'Trao đổi trực tiếp', proposal: 'Quan tâm điều kiện phân phối khu vực (dữ liệu Demo).', status: 'Đang trao đổi', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 02' },
  { id: 'demo-dlr-3', code: 'HKS-DLR-2027-903', businessName: 'Cửa hàng Thiết bị Y tế Demo 03', contactName: 'Đại diện Demo 03', phone: '0900002003', region: 'Miền Nam (Demo)', productInterest: 'Tất cả 6 dòng HAKASI', orderVolume: 'Chưa xác định', proposal: 'Nhận hồ sơ thông số sản phẩm (dữ liệu Demo).', status: 'Mới tiếp nhận', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 03' },
  { id: 'demo-dlr-4', code: 'HKS-DLR-2027-904', businessName: 'Cửa hàng Thiết bị Y tế Demo 04', contactName: 'Đại diện Demo 04', phone: '0900002004', region: 'Tây Nguyên (Demo)', productInterest: 'HKS 03', orderVolume: 'Chưa xác định', proposal: 'Hồ sơ mẫu kiểm thử (Demo).', status: 'Tạm hoãn', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 04' },
  { id: 'demo-dlr-5', code: 'HKS-DLR-2027-905', businessName: 'Cửa hàng Thiết bị Y tế Demo 05', contactName: 'Đại diện Demo 05', phone: '0900002005', region: 'Đồng bằng sông Cửu Long (Demo)', productInterest: 'HKS 01 Plus', orderVolume: 'Chưa xác định', proposal: 'Hồ sơ mẫu kiểm thử (Demo).', status: 'Mới tiếp nhận', emailStatus: 'Email chưa được cấu hình', isDemo: true, createdAtLabel: 'Demo 05' },
];

export const DEMO_SERIAL_SEED: SerialRecord[] = [
  { id: 'SN-DEMO-M1-0001', serial: 'SN-DEMO-M1-0001', modelCode: 'DEMO-M1', sku: 'DEMO-M1-12AH', receivedDate: '2026-09-20', supplier: 'Nhà cung cấp Demo', status: 'Bàn giao', orderCode: 'HKS-ORD-2027-9004', isDemo: true },
  { id: 'SN-DEMO-M1-0002', serial: 'SN-DEMO-M1-0002', modelCode: 'DEMO-M1', sku: 'DEMO-M1-12AH', receivedDate: '2026-11-10', supplier: 'Nhà cung cấp Demo', status: 'Có sẵn', isDemo: true },
  { id: 'SN-DEMO-M1-0003', serial: 'SN-DEMO-M1-0003', modelCode: 'DEMO-M1', sku: 'DEMO-M1-20AH', receivedDate: '2026-11-10', supplier: 'Nhà cung cấp Demo', status: 'Giữ hàng', orderCode: 'HKS-ORD-2027-9001', holdExpiresAt: '24 giờ từ lúc giữ', isDemo: true },
  { id: 'SN-DEMO-M2-0001', serial: 'SN-DEMO-M2-0001', modelCode: 'DEMO-M2', sku: 'DEMO-M2-12AH', receivedDate: '2026-10-05', supplier: 'Nhà cung cấp Demo', status: 'Đã bán', orderCode: 'HKS-ORD-2027-9002', isDemo: true },
  { id: 'SN-DEMO-M2-0002', serial: 'SN-DEMO-M2-0002', modelCode: 'DEMO-M2', sku: 'DEMO-M2-12AH', receivedDate: '2026-11-15', supplier: 'Nhà cung cấp Demo', status: 'Có sẵn', isDemo: true },
  { id: 'SN-DEMO-M3-0001', serial: 'SN-DEMO-M3-0001', modelCode: 'DEMO-M3', sku: 'DEMO-M3-20AH', receivedDate: '2026-11-18', supplier: 'Nhà cung cấp Demo', status: 'Đang kiểm tra', isDemo: true },
  { id: 'SN-HKS06-SAMPLE', serial: 'SN-HKS06-SAMPLE', modelCode: 'HKS 06', sku: 'HKS-06', receivedDate: '2026-12-01', supplier: 'Chờ cập nhật', status: 'Nhập kho', note: 'Bản ghi định dạng Serial mẫu (Demo)', isDemo: true },
];
