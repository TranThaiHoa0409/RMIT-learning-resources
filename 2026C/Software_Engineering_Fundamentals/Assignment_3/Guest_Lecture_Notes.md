# Guest Lecture: Software Testing in Industry — Bản đọc thay cho buổi nghe

> **Diễn giả:** Vu Hoang Viet, Solution Architect tại Panasonic R&D Center Vietnam
> **Nguồn:** [github.com/vietvuh/hello-software-testing](https://github.com/vietvuh/hello-software-testing), thư mục `docs/talk/`
> **Cách đọc:** đọc từ trên xuống. Thuật ngữ giữ nguyên tiếng Anh để bạn dùng được trong bài nộp.
> Ô **💡 Giải thích thêm** là phần mình bổ sung cho dễ hiểu, **không phải lời diễn giả**. Đừng ghi nó vào reflection như ý của họ.

---

## Mục lục

0. [Bức tranh lớn trong 1 phút](#0-bức-tranh-lớn-trong-1-phút)
1. [Vì sao phải test?](#1-vì-sao-phải-test)
2. [Ứng dụng ví dụ](#2-ứng-dụng-ví-dụ)
3. [Testing trong quy trình Agile/Scrum](#3-testing-trong-quy-trình-agilescrum)
4. [Test design và test case](#4-test-design-và-test-case) ← phần quan trọng nhất cho A3
5. [Automation testing](#5-automation-testing) ← phần khó nhất
6. [Kết bài của diễn giả](#6-kết-bài-của-diễn-giả)
7. [Phụ lục](#7-phụ-lục)
8. [Dùng cho Assignment 3](#8-dùng-cho-assignment-3)
9. [Bảng thuật ngữ](#9-bảng-thuật-ngữ)

---

## 0. Bức tranh lớn trong 1 phút

Cả buổi chỉ xoay quanh một ý:

> **Testing không phải là một giai đoạn nằm sau khi code. Nó diễn ra ở mọi bước, và cả team cùng chịu trách nhiệm.**

Diễn giả đi theo một tính năng thật của một app nhỏ, từ requirement đến automated test:

```text
Câu chuyện bug thật  →  Testing nằm đâu trong Scrum  →  Thiết kế test  →  Tự động hoá
      (phần 1)                   (phần 3)                  (phần 4)          (phần 5)
```

Học xong bạn cần làm được 3 việc:

1. Chỉ ra testing nằm ở đâu trong từng hoạt động Scrum.
2. Từ Epic, Story và Acceptance Criteria suy ra test case bằng các kỹ thuật chuẩn.
3. Biết khi nào dùng **Playwright**, khi nào dùng **k6**, và đọc được script cơ bản.

---

## 1. Vì sao phải test?

### 1.1. Câu chuyện: cả toà nhà không vào được app

Chuyện thật từ dự án của diễn giả, năm 2022. Sau **6 tháng** phát triển, sản phẩm go-live. Nó có một cơ chế chống tấn công: **giới hạn số request từ cùng một địa chỉ IP**.

Ngay ngày đầu, **cả một toà nhà bị chặn**.

![Hàng trăm người trong một toà nhà dùng chung một IP nên bị rate limit chặn hết, còn người ở nhà vẫn vào được](guest_lecture_images/blocked-building.png)

**Đọc hình:** bên trái là hàng trăm người thật. Tất cả đi ra Internet qua một cổng chung (NAT), nên app chỉ thấy **một IP** `203.0.113.7`. Bộ đếm tưởng đó là một kẻ tấn công rất bận rộn và chặn luôn. Người dùng ở nhà (màu xanh lá) có IP riêng nên vẫn vào bình thường.

> 💡 **Giải thích thêm: NAT là gì?** Network Address Translation. Router của công ty "gom" mọi máy bên trong thành một địa chỉ công khai duy nhất. Giống như cả toà nhà gửi thư nhưng chỉ ghi chung một địa chỉ người gửi.

**Hậu quả**

- Sản phẩm bị chuyển sang chế độ **Maintenance** ngay trong ngày go-live.
- Phải sửa gấp dưới áp lực lớn.

**Root cause** (nguyên nhân gốc)

1. Cơ chế bảo vệ được **viết trong application code**, thay vì dùng firewall chuyên dụng.
2. **Testing không bao phủ trường hợp này:** nhiều người thật đứng sau một IP.

**Những câu hỏi mà một test đáng lẽ phải đặt ra**

| Câu hỏi | Loại test |
| --- | --- |
| Đúng ngưỡng giới hạn thì sao? Vượt 1 request thì sao? | Boundary |
| 500 người dùng chung một IP thì sao? | Negative, tình huống đời thực |
| Lượng truy cập lúc go-live, site có chịu nổi không? | Performance & load |

> ⭐ **Câu đắt nhất buổi:** *"The code did what it was written to do. Nobody tested whether that was right."*
> Code làm đúng những gì được viết. Không ai kiểm tra xem cái được viết đó có **đúng** hay không.

> 💡 **Giải thích thêm:** firewall cũng giới hạn theo IP thì vẫn có thể chặn nhầm người sau NAT. Nên bài học bền nhất là điểm 2: phải test với **cách người dùng thật sự truy cập**.

### 1.2. Testing là gì và để làm gì?

**Testing:** kiểm tra phần mềm có làm đúng điều người ta cần không, và tìm ra rủi ro **trước khi** người dùng thật gặp phải.

| Lý do | Nghĩa là | Trong câu chuyện |
| --- | --- | --- |
| **Quality management** suốt vòng đời | Kiểm tra cả requirement, design, code, release, không chỉ bước cuối | "Nhiều user chung một IP" chưa bao giờ được hỏi |
| **Early awareness** về rủi ro | Sửa trước go-live rẻ hơn nhiều | Team biết lỗi từ chính người dùng, ngay ngày đầu |
| **Hệ thống ổn định** qua nhiều năm bảo trì | Mỗi thay đổi đều được đối chiếu với những gì đang chạy tốt | Bản sửa không được làm bug cũ quay lại |

> ⚠️ **Testing không thể chứng minh là không còn bug.** Nó chỉ giảm rủi ro và cho bạn biết mình đang biết được những gì.

---

## 2. Ứng dụng ví dụ

Mọi khái niệm trong buổi đều minh hoạ bằng một app rất nhỏ. App cố tình nhỏ, vì **điều cần học là quy trình quanh nó**.

![Sơ đồ: User truy cập Frontend React, Frontend gọi Backend Go, Auth0 lo đăng nhập và xác minh token](guest_lecture_images/SoftwareTesting-Example.png)

| Thành phần | Nhiệm vụ |
| --- | --- |
| **Frontend** (React) | Các trang người dùng nhìn thấy |
| **Backend API** (Go) | Trả lời các lời gọi từ frontend, bảo vệ dữ liệu riêng tư |
| **Auth0** | Dịch vụ đăng nhập: xác minh bạn là ai và cấp **token** |

> 💡 **Giải thích thêm: token là gì?** Giống vé vào cổng. Đăng nhập xong, Auth0 đưa cho bạn một "vé". Mỗi lần frontend xin dữ liệu riêng tư thì chìa vé ra, backend kiểm tra vé thật hay giả.

![Landing page hiển thị lời chào và nút Login](guest_lecture_images/ExampleForTesting.png)

| Trang | Ai vào được | Chuyện gì xảy ra |
| --- | --- | --- |
| **Landing page** | Mọi người | Khách thấy lời chào và nút **Login**. Người đã đăng nhập thấy "Hello \<tên\>", **Profile**, **Logout** |
| **Login with Auth0** | Khách | Chuyển sang Auth0 để đăng nhập rồi quay về landing page |
| **Profile page** | Người đã đăng nhập | Hiện tên, email, ảnh. Khách bị đẩy sang Login |

---

## 3. Testing trong quy trình Agile/Scrum

Testing có mặt ở **cả ba giai đoạn**:

```text
 CHUẨN BỊ SPRINT          TRONG SPRINT            SAU SPRINT
 hiểu yêu cầu,     ──►    code, test,      ──►    tiếp tục soi,
 thiết kế test            ghi bug                 thêm test case
       ▲                                               │
       └────────────────  quay lại backlog  ◄──────────┘
```

### 3.1. Trước sprint: từ requirement đến backlog

![Requirements của PO đi qua phân tích, chia thành Epic, Feature, Story, rồi Feature design, Test design và vào Backlog](guest_lecture_images/SoftwareTesting-Agile.BeforeSprint.png)

**Đọc hình từ trái sang phải:**

| Bước | Ai làm | Ra được gì |
| --- | --- | --- |
| Requirements | Product Owner (PO) | Business cần gì |
| Analysis & brainstorming | Business Analyst (BA), Solution Architect (SA) | Phân tích nghiệp vụ, high-level design |
| Chia nhỏ | BA, SA, Dev team | Epic, Feature, Story |
| Feature design rồi Test design | Dev team | UI, flow, API spec; và **test cái gì** |
| Backlog | Dev team | Implementation task, **test case, test task** |

Hai điểm cần nhớ:

- **Design cũng test được:** review UI, flow, API spec sẽ lòi ra vấn đề khi chưa có dòng code nào.
- Việc test **nằm sẵn trong backlog trước khi sprint bắt đầu**.

### 3.2. Cả team phải hiểu giống nhau: Acceptance Criteria

Trước khi ai đó viết code, cả team phải **hiểu** và **đồng ý** về tính năng. Sự đồng ý đó được viết thành **Acceptance Criteria (AC)**:

```gherkin
Scenario: Greeting for a signed-in user
  Given I am signed in as "Test Student"          # bối cảnh ban đầu
  When I open the landing page                    # hành động
  Then the page shows "Hello Test Student"        # kết quả mong đợi
  And the top bar shows "Profile" and "Logout" and no "Login"
```

> ⭐ **No testable AC, no sprint.** Story mà AC không test được thì chưa được đưa vào sprint.

Nếu hai người đọc một story theo hai cách, một trong hai sẽ build hoặc test **sai**.

### 3.3. Viết test case trước khi code

```text
AC: khách và người đã đăng nhập thấy đúng top bar
 ├─ TC-LAND-09  đã đăng nhập: có "Profile" và "Logout", không có "Login"
 └─ TC-LAND-15  khách: không đổi, vẫn thấy "Login"
```

Lợi ích:

- Developer biết **chính xác** thế nào là "done" trước khi code.
- Điểm mơ hồ lộ ra lúc sửa chỉ tốn **một cuộc nói chuyện**.
- Tính năng xong là test được ngay.

### 3.4. Trong sprint: code, test, ghi lại

![Backlog được code rồi test; bug ghi ngược vào backlog, kết quả ra Test Report](guest_lecture_images/SoftwareTesting-Agile.OnSprint.png)

1. Developer lấy task từ backlog và code.
2. Test tính năng bằng cách chạy qua các **test case**.
3. Có bug thì **ghi vào backlog** (đường nét đứt trong hình).
4. Kết quả đưa vào **test report**.

### 3.5. Testing không dừng lại

```text
Tìm thấy → Ghi vào backlog → Xếp vào sprint → Sửa → Test lại
```

**Không phải bug nào cũng sửa ngay.** Team quyết định:

| Sửa ngay | Lên kế hoạch sau |
| --- | --- |
| Hỏng luồng chính hoặc bảo mật, nhiều người bị, không có cách lách | Các trường hợp còn lại |

Ví dụ thật trong repo là **BUG-1**: đăng nhập thỉnh thoảng không quay về app. Bug được ghi kèm bước tái hiện và bằng chứng, priority Medium, và **vẫn đang open, chưa rõ nguyên nhân**.

**Testing còn đẻ ra test case mới.** Case viết trước khi code là chưa đủ:

- Bấm nút hai lần thì sao?
- Logout rồi bấm **Back** thì sao?
- Đang làm dở thì rớt mạng?

Người thật đụng thế giới thật sẽ thấy cái mà thiết kế bỏ sót.

### 3.6. Trước khi lên production chạy test gì?

Hình dung như kiểm tra xe trước chuyến đi xa: mỗi lần kiểm tra tìm một loại vấn đề khác.

**Mỗi sprint, chủ yếu tự động:**

| Test | Nói dễ hiểu | Trong app ví dụ |
| --- | --- | --- |
| **Smoke** | Có khởi động được không? | Trang mở được, health check của backend trả lời |
| **Functional** | Tính năng mới có làm đúng việc không? | Người đã đăng nhập nhận lời chào |
| **System (E2E)** | Các phần ghép lại có chạy không? | Login qua Auth0, thấy lời chào, logout |
| **Regression** | Cái cũ còn chạy không? | Thêm trang Profile xong, login vẫn ổn |

**Kiểm tra thêm trước khi release:**

| Test | Nói dễ hiểu | Trong app ví dụ |
| --- | --- | --- |
| **Security** | Người không được phép có lọt vào được không? | Token giả hoặc thiếu token bị từ chối |
| **Performance & load** | Đông người vào cùng lúc có chịu nổi không? | Mọi người mở app lúc 8:00 sáng |
| **Acceptance (UAT)** | Đây có đúng cái user cần không? | PO dùng thử và gật đầu |

Máy làm phần lặp lại; **con người** vẫn là người phán xét acceptance và khám phá những thứ không ai viết script.

---

## 4. Test design và test case

### 4.1. Khác nhau chỗ nào?

> ⭐ **Test design trả lời *test CÁI GÌ* và *TẠI SAO*. Test case trả lời *test NHƯ THẾ NÀO*.**
> Design làm trước, case viết sau.

| Không có design | Có design |
| --- | --- |
| Case chạy theo từng story, từng màn hình | Case chạy theo **luồng nghiệp vụ** |
| Bỏ sót liên kết giữa các tính năng | Liệt kê được tính năng nào ảnh hưởng nhau |
| Dễ viết nhiều case na ná nhau | Mỗi case phủ một rủi ro khác nhau |
| Không trả lời được "xong chưa?" | Đối chiếu độ phủ với AC được |

### 4.2. Ví dụ: trang Profile "tưởng dễ"

Yêu cầu nghe rất đơn giản: *"hiện tên và email của user"*. Nhưng trang đó **không đứng một mình**:

```text
Cấu hình Auth0 (FT-3)     Auth0 biết gì và bỏ gì vào token
Login (FT-8, FT-13)       App xin quyền gì: openid profile email
Page guard (FT-10)        Ai được mở trang
        └──────────►      Trang Profile (FT-11)
```

Test design buộc team hỏi **trước khi code**:

| Câu hỏi | Nếu không ai hỏi |
| --- | --- |
| Khách gõ thẳng URL vào trang được không? | Trang riêng tư mở cho cả thế giới |
| App có xin Auth0 email không? | Go-live thì email trống |
| User không có ảnh hoặc tên thì sao? | Card bị vỡ hoặc trống |
| Logout xong trên màn hình còn gì? | Người dùng sau thấy dữ liệu của bạn |

> ⭐ *"Test cases check what we thought of. Test design is how we think of it."*
> Test case kiểm tra những gì ta **đã nghĩ tới**. Test design là **cách để nghĩ tới** chúng.

### 4.3. Design cũng test được: API contract

Trước khi code, team viết hợp đồng API cho `/greeting`:

| Request | Status | Body |
| --- | --- | --- |
| Token hợp lệ | 200 | `{"message": "Hello <name>"}` |
| Không có token | 401 | `ERR_TOKEN_REQUIRED` — "Token is missing" |
| Token sai | 401 | `ERR_ILLEGAL_TOKEN` — "Token is illegal" |

- Team frontend và backend làm **song song** theo cùng một hợp đồng.
- QA viết API test **trước khi có code**.
- Câu hỏi kiểu "`Bearer` rỗng là *thiếu* hay *sai*?" phát hiện ở đây gần như không tốn gì.

> 💡 **Giải thích thêm:** `200` là thành công, `401` là "bạn chưa chứng minh được bạn là ai".

### 4.4. Viết test design thế nào?

Mỗi feature một test design:

| Bước | Câu hỏi phải trả lời |
| --- | --- |
| 1. Scope | Test cái gì, và **không** test cái gì? |
| 2. Test basis | Tài liệu nào quy định thế nào là đúng? (AC, API spec, page) |
| 3. Dependencies | Feature hay setting nào có thể làm kết quả thay đổi? |
| 4. Techniques | Input và trạng thái nào là quan trọng? |
| 5. Coverage | Mỗi AC đã có ít nhất một test case chưa? |
| 6. Open questions | Chỗ nào chưa rõ? **Hỏi, đừng đoán** |

Dồn công sức nhiều nhất vào chỗ **hỏng thì đau nhất** (risk-based testing).

**Template:**

```text
# Test design: <feature ID và tên>
1. Scope            trong / ngoài phạm vi
2. Test basis       link tới AC, API spec, quyết định
3. Environment      cái gì chạy thật, cái gì stub, test data
4. Techniques       partitions, boundaries, decision table, states
5. Coverage         acceptance criterion → test case ID
6. Not covered      bỏ qua gì, vì sao
7. Open questions
```

### 4.5. Bốn kỹ thuật chọn test case (đoạn khó, đọc chậm)

Không thể thử mọi input. Các kỹ thuật này giúp chọn **ít case mà bắt được nhiều lỗi**.

#### a) Equivalence Partitioning — chia nhóm

Những input được xử lý giống nhau thì gom một nhóm, mỗi nhóm **chọn một đại diện**.

Ví dụ trang Profile, nhóm theo nội dung token:

| Token chứa gì | Trang phải hiện | Case |
| --- | --- | --- |
| Đủ thông tin | Tên, email, user ID | TC-PROF-01 |
| Không có ảnh | Chữ cái đầu của tên | TC-PROF-02 |
| Link ảnh hỏng | Chữ cái đầu của tên | TC-PROF-04 |
| Thiếu hoặc trống thông tin | "Not provided" | TC-PROF-05 |
| Email đã / chưa verify | Badge tương ứng | TC-PROF-06 |
| Giá trị rất dài hoặc không phải tiếng Anh | Vẫn đọc được | TC-PROF-07 |
| Đã logout | Không còn gì trên trang | TC-PROF-14 |

Chuyện **ai được mở trang** nằm ngoài scope ở đây, vì thuộc về FT-10.

#### b) Boundary Value Analysis — soi mép

Bug hay trốn ở ranh giới. Có giới hạn 100 request thì thử **100** và **101**.

```text
   cho qua                     │   chặn
 ... 98    99    [100]         │  [101]   102 ...
                   ▲           │    ▲
              ngay trong mép   │  ngay ngoài mép
```

Ví dụ trong app: **clock skew 60 giây**.

> 💡 **Giải thích thêm:** token có giờ hết hạn, nhưng đồng hồ của hai máy chủ có thể lệch nhau chút. Nên backend "du di" 60 giây.

| Token đã hết hạn | Kết quả |
| --- | --- |
| 59 giây trước | ✅ vẫn nhận |
| 61 giây trước | ❌ từ chối |

#### c) State Transition — đi theo trạng thái

Vẽ các trạng thái và mũi tên chuyển giữa chúng. **Mỗi mũi tên cần một test case.**

Landing page:

```text
 mở / reload ──►  LOADING  ──── thành công ───►  HIỆN LỜI CHÀO
                    │  ▲
                lỗi │  │ reload
                    ▼  │
                  HIỆN LỖI
```

#### d) Decision Table — bảng quyết định

Dùng khi kết quả phụ thuộc **nhiều điều kiện cùng lúc**. Kỹ thuật này được nhắc trong bài tập của diễn giả; bảng dưới là 💡 ví dụ mình tự đặt cho chuyện đăng ký môn:

| Điều kiện / Kết quả | R1 | R2 | R3 | R4 |
| --- | --- | --- | --- | --- |
| Đã đăng nhập? | Có | Có | Có | Không |
| Còn chỗ? | Có | Có | Không | – |
| Trùng lịch? | Không | Có | – | – |
| **Kết quả** | Đăng ký thành công | Cảnh báo trùng lịch | "Course full" | Chuyển sang Login |

### 4.6. Normal, Abnormal, Boundary

Với mỗi hành vi, hỏi đủ ba câu để không chỉ test "đường đẹp" (happy path):

| Loại | Câu hỏi | Ví dụ trong app |
| --- | --- | --- |
| **Normal** (positive) | Input đúng thì chạy đúng không? | Token hợp lệ nhận được lời chào |
| **Abnormal** (negative) | Input sai thì có **thất bại an toàn** không? | Không token hoặc token méo bị từ chối; tên rỗng thì dùng tên mặc định |
| **Boundary** | Ngay tại mép thì sao? | Hết hạn 59s được nhận, 61s bị từ chối |

### 4.7. Tách AC thành test case

Landing page (FT-4):

| Acceptance criterion | Test case | Loại |
| --- | --- | --- |
| Khách thấy lời chào | TC-LAND-01 | Positive |
| Có loading indicator | TC-LAND-02 | State |
| Backend sập thì hiện thông báo thân thiện | TC-LAND-03 | Negative |
| Câu trả lời không dùng được thì hiện cùng thông báo đó | TC-LAND-04 | Negative |
| Reload sau lỗi thì hồi phục | TC-LAND-05 | Recovery |
| Gọi đúng backend đã cấu hình | TC-LAND-06 | Positive |
| Lời chào hiển thị dạng plain text | TC-LAND-07 | Security |

> ⭐ **Một AC có thể cần nhiều case, và AC nào cũng cần ít nhất một.**

> 💡 **Giải thích thêm TC-LAND-07:** nếu backend trả về một đoạn HTML/script mà trang chạy nó thật, kẻ xấu có thể chèn mã độc (XSS). "Plain text" nghĩa là chỉ in ra như chữ.

### 4.8. Cấu trúc một test case

Ví dụ thật `TC-LAND-01`:

| Phần | Nội dung |
| --- | --- |
| ID & liên kết | TC-LAND-01, FT-4, TK-54, AC "Visitor sees the welcome message" |
| Type / Priority | Positive / High |
| Preconditions | Frontend đang chạy; câu trả lời của backend được stub |
| Test data | `200 {"message": "Welcome to Hello Testing"}` |
| Steps | 1. Mở `/` |
| Expected result | Heading là lời chào; có nút **Login**; không có alert, không còn loading |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` |

> ⭐ **Người khác phải chạy được mà không cần hỏi bạn.**

### 4.9. Manual và Automated: cần cả hai

Chỉ tự động hoá khi đủ 3 thứ: **test design rõ**, **test case định nghĩa rõ**, **expected result chính xác**.

| Automated | Manual |
| --- | --- |
| Lặp lại các kiểm tra đã biết, rất nhanh | Khám phá điều chưa biết |
| Chạy mỗi lần thay đổi, trong pipeline | Tính năng mới, trải nghiệm người dùng |

Automated test **chỉ kiểm tra những gì đã được thiết kế**. Con người thì:

- đi xuyên cả hệ thống và thấy điều không ai thiết kế,
- nghĩ như user thật: nóng vội, bối rối, tò mò,
- hỏi "cái này **đúng** không?", chứ không chỉ "có **khớp** không?".

### 4.10. Đầu ra của testing: Test Report

Báo cáo thật của diễn giả (Playwright, tính năng silent login, 3 trình duyệt):

![Playwright report: đa số test pass, TC-SILENT-13 trên Chromium và TC-SILENT-12 trên Firefox fail sau 30 giây](guest_lecture_images/TestReport.png)

**Đọc hình:** ✔ xanh là pass, ✘ đỏ là fail; nhãn màu là trình duyệt; số bên phải là thời gian chạy. Hai dòng đỏ đều dừng ở đúng **30.0s**, tức là timeout.

| Report cho thấy | Team làm gì |
| --- | --- |
| Case nào pass, theo ID và trình duyệt | Biết cái gì đang chạy được |
| Hai dòng fail | Ghi bug vào backlog (BUG-1) |
| Mỗi test mất bao lâu | Phát hiện bước chậm hoặc bị treo |

---

## 5. Automation testing

### 5.1. Vì sao tự động hoá?

Chạy tay lại mọi case sau mỗi thay đổi là không xuể.

| Khi nào | Ở đâu | Chạy gì | Câu hỏi |
| --- | --- | --- | --- |
| Mỗi pull request | CI | Unit test, lint | "Thay đổi của tôi có làm hỏng gì không?" |
| Trong sprint (vd. mỗi đêm) | dev | Functional, E2E | "Các mảnh còn ghép được không?" |
| Trước release | test env | Full regression, performance & load | "Bản này đủ an toàn để ship chưa?" |
| Sau release, định kỳ | production | Chỉ health & smoke check | "Người dùng còn xài được không?" |

Người sửa code năm thứ ba có thể không phải người viết nó. **Bộ test nhớ hộ những gì phải tiếp tục chạy.**

> 💡 **Giải thích thêm:** *CI (Continuous Integration)* là máy chủ tự chạy test mỗi khi có người đẩy code. *Lint* là công cụ soi lỗi viết code mà không cần chạy.

### 5.2. Test pyramid — ba tầng

```text
              /\
             /E2E\            ít     hành trình người dùng xuyên các service
            /------\
           /  API   \         vừa    từng service, từng chức năng
          /----------\
         /    Unit    \       nhiều  từng class, function trong code
        /--------------\

   Performance & load test đứng bên cạnh: cùng hệ thống đó, nhưng bị ép tải.
```

| Tầng | Kiểm tra | Công cụ |
| --- | --- | --- |
| Unit | Một function, class hay component | `go test`, Vitest |
| Functional | Một service qua API | Playwright |
| End-to-end | Cả hành trình từ UI đến backend | Playwright |
| Performance & load | Tốc độ, hành vi khi tải cao | Grafana k6 (mới dự định) |

> 💡 **Vì sao là hình tháp?** Càng lên cao test càng chậm, dễ hỏng vặt và tốn công bảo trì. Nên đáy nhiều, đỉnh ít.

**Traceability** — mỗi automated test lần ngược được về nguồn gốc:

```text
Requirement → Epic → Feature → Story (AC) → Task → Test case  → Automated test       → CI run
REQ-APP-05    EP-4   FT-9      AC           TK-56  TC-GREET-02  greeting-auth.spec.ts
```

### 5.3. Unit test

Kiểm tra một mảnh code nhỏ, developer biết ảnh hưởng **trong vài giây**.

Backend (Go), chính là boundary của clock skew:

```go
{"expired just inside the skew", ... -clockSkew + time.Second ..., true},   // hết hạn 59s: nhận
{"expired just past the skew",   ... -clockSkew - time.Second ..., false},  // hết hạn 61s: từ chối
```

Frontend (Vitest), không bao giờ tải ảnh đại diện không an toàn:

```typescript
it.each([
  'http://example.com/a.png',   // không mã hoá (http)
  'javascript:alert(1)',        // mã độc giả làm link
  'a.png',                      // đường dẫn không đầy đủ
])('does not use %s as the picture', (picture) => {
  expect(toProfile(user({ picture })).pictureUrl).toBeUndefined();
});
```

Một bảng dữ liệu, nhiều case: Go test **giá trị biên**, TypeScript test **giá trị xấu**.

### 5.4. Test doubles: Stub và Mock (đoạn khó)

Code thường phải gọi backend, database, Auth0. Muốn test riêng nó thì thay mấy thứ đó bằng **đồ đóng thế** (như diễn viên đóng thế trong phim).

- **SUT** (System Under Test): thứ đang được test.
- **Test double**: vật đóng thế cho thứ mà SUT phụ thuộc vào.

| Double | Làm gì | Trả lời câu hỏi |
| --- | --- | --- |
| **Stub** | Đưa câu trả lời soạn sẵn **cho** SUT | "SUT phản ứng thế nào với input này?" |
| **Mock** | Kiểm tra SUT có gọi **đúng** như mong đợi | "SUT có làm đúng với thứ nó phụ thuộc không?" |

(Còn có *dummy*, *spy*, *fake*.)

```text
            trả về 401                     gọi logout()?
   [STUB backend] ───────►  [ SUT: Greeting ]  ───────►  [MOCK Auth0 logout]
        "giả vờ token sai"                             "ghi lại xem có bị gọi không"
```

```typescript
// STUB: backend trả 401
answer(() => HttpResponse.json({ 'error-code': 'ERR_ILLEGAL_TOKEN' }, { status: 401 }));

// MOCK: đóng thế logout của Auth0 và ghi lại cách nó bị gọi
const logout = vi.fn(() => Promise.resolve());

renderWithProviders(<Greeting />, { auth: { ...signedIn, logout } });

await waitFor(() => expect(logout).toHaveBeenCalledWith({ openUrl: false }));
```

Ý nghĩa: *"Khi backend bảo token không hợp lệ, component phải tự logout."*

### 5.5. Functional testing qua API

Service chạy thật, test gọi thẳng API, **không mở trình duyệt**, không đụng frontend.

```typescript
// TC-GREET-02: không có token thì không được chào
test('TC-GREET-02 a request without a token is rejected @api', async ({ greetingClient }) => {
  await expectTokenRequired(await greetingClient.get());
});

// TC-GREET-01: token thật thì được nhận
const response = await greetingClient.get({ headers: bearer(tokens.accessToken) });
expect(response.status()).toBe(200);
expect(await response.json()).toEqual({ message: `Hello ${name}` });
```

Thói quen tốt: tên test mang **test case ID**; client và assertion viết một lần, dùng chung.

### 5.6. E2E testing: những gì user thấy

Điều khiển **trình duyệt thật**.

```typescript
test('TC-LAND-08 a signed-in user sees the greeting of /greeting @e2e', async ({
  landingPage, signedIn, greetingStub,
}) => {
  await signedIn();                                               // Arrange: chuẩn bị
  await landingPage.goto();                                       // Act: hành động

  await expect(landingPage.heading).toHaveText(greetingMessage);  // Assert: kiểm tra
  expect(greetingStub.requests.map((r) => r.headers.authorization)).toEqual([
    `Bearer ${STUB_ACCESS_TOKEN}`,
  ]);
});
```

| Loại | Auth0 và backend | Ưu điểm |
| --- | --- | --- |
| **Public** test | Giả (stub) | Nhanh, ổn định, không cần mật khẩu |
| **Secured** test | Thật | Chứng minh các mảnh thực sự ghép được |

Thói quen nên giữ:

- **Arrange – Act – Assert.**
- **Page Object** (`landingPage`): gom cách thao tác một trang vào một chỗ, UI đổi thì sửa một nơi.
- Các test **độc lập** với nhau.
- Test *flaky* (lúc pass lúc fail) thì **sửa**, đừng chỉ chạy lại.

### 5.7. Test luồng đăng nhập OAuth2 + PKCE (đoạn khó nhất)

Login khó test vì trình duyệt **rời app**, sang Auth0, rồi **quay về**.

```text
   APP                                   AUTH0
    │  ① chuyển hướng + code_challenge     │
    │ ───────────────────────────────────► │
    │                    ② user nhập email/mật khẩu TẠI Auth0
    │  ③ chuyển về app kèm "code"          │
    │ ◄─────────────────────────────────── │
    │  ④ gửi code + code_verifier          │
    │ ───────────────────────────────────► │
    │  ⑤ trả token                         │
    │ ◄─────────────────────────────────── │
```

> 💡 **Giải thích thêm PKCE** (đọc là "pixy"):
> 1. App tự sinh một chuỗi bí mật ngẫu nhiên: `code_verifier`.
> 2. App chỉ gửi **bản băm** của nó (`code_challenge`) ở bước ①.
> 3. Ở bước ④ app đưa chuỗi gốc; Auth0 băm lại và so sánh.
>
> Ai chộp được `code` ở bước ③ cũng vô dụng vì không có chuỗi gốc. App chạy trên trình duyệt không giấu được `client_secret`, nên dùng cách này.

Test `TC-LOGIN-10` kiểm tra đúng những điều đó:

```typescript
expect(sent.get('grant_type')).toBe('authorization_code');
expect(sent.has('client_secret')).toBe(false);          // không gửi secret
expect(codeChallenge(sent.get('code_verifier') ?? '') === asked.get('code_challenge')).toBe(true);
```

- Test **theo dõi cả redirect và request**, không chỉ màn hình.
- Mật khẩu test user lấy từ **environment variable**, không viết trong code.
- Tắt trace và screenshot để không ghi lại bí mật.

### 5.8. Performance & load testing

Không hỏi "chạy được không?" mà hỏi "**đông người vào còn chạy được không?**". Dùng để:

- test dưới tải cao,
- đo giới hạn hiệu năng,
- xác minh hệ thống scale được và luôn sẵn sàng.

Công cụ: **JMeter** (lâu đời) và **Grafana k6** (mới hơn, viết test bằng code).

Tình huống: **8:00 sáng, ai cũng mở app.**

```javascript
export const options = {
  stages: [
    { duration: '1m', target: 200 }, // tăng dần lên 200 user ảo
    { duration: '3m', target: 200 }, // giữ nguyên
    { duration: '1m', target: 0 },   // giảm về 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% request dưới 500 ms
    http_req_failed: ['rate<0.01'],   // lỗi dưới 1%
  },
};
```

```text
 user ảo
   200 │      ┌────────────────┐
       │     /                  \
       │    /                    \
     0 └───/──────────────────────\───► phút
       0   1                      4   5
```

> 💡 **p95 là gì?** Xếp mọi request từ nhanh đến chậm, p95 là mốc mà 95% nhanh hơn nó. Trung bình có thể đẹp trong khi một nhóm người dùng chờ rất lâu; p95 làm lộ nhóm đó.

| Kiểu test | 💡 Ý nghĩa |
| --- | --- |
| Smoke | Tải rất nhẹ, xem script và hệ thống có chạy không |
| Load | Tải bình thường và cao điểm dự kiến |
| Stress | Đẩy quá mức để tìm điểm gãy |
| Spike | Tăng vọt đột ngột |
| Soak | Tải vừa nhưng kéo dài nhiều giờ, tìm rò rỉ bộ nhớ |

**Threshold** quyết định lần chạy pass hay fail. **Không bao giờ** load test production khi chưa được phép.

> Lưu ý: script k6 này chỉ là **minh hoạ**, bộ k6 chưa có trong repo.

### 5.9. Demo và CI gate

Demo: khởi động app bằng Docker → chạy một E2E test có mở trình duyệt → cố tình làm hỏng locator → mở report và trace → xem kết quả k6.

```text
Pull request ──► unit test + lint ──► Playwright ──► đỏ? KHÔNG cho merge
Merge vào main ──► build Docker image ──► đẩy lên ghcr.io
```

Đây là **thiết kế** pipeline của dự án; các workflow này chưa được commit.

---

## 6. Kết bài của diễn giả

### 6.1. Five takeaways

| # | Nguyên văn | Nghĩa |
| --- | --- | --- |
| 1 | Testing starts at the requirement, not after coding. | Test bắt đầu từ requirement |
| 2 | No testable Acceptance Criteria, no Ready story. | AC không test được thì story chưa sẵn sàng |
| 3 | Design tests top-down from Epics; write cases bottom-up from AC. | Thiết kế từ trên xuống, viết case từ dưới lên |
| 4 | Use techniques (boundaries, decision tables, states) to choose cases. Do not guess. | Dùng kỹ thuật, đừng đoán |
| 5 | Automate what repeats: Playwright for behaviour, k6 for performance, both gated in CI. | Tự động hoá cái lặp lại |

```text
        TOP-DOWN (test design)            BOTTOM-UP (test case)
              Epic                              Test case
               ↓                                    ↑
             Story                                  AC
               ↓                                    ↑
        kịch bản cần test                         Ticket
```

### 6.2. Nghề testing

| Vai trò | Làm gì |
| --- | --- |
| **QA engineer** | Lo chất lượng tổng thể: test design, exploratory và manual testing |
| **Test Automation Engineer** | Xây và bảo trì automated test |
| **SDET** | Developer chuyên viết framework, công cụ test, giúp sản phẩm dễ test |

Kỹ năng nên có: một ngôn ngữ lập trình, Playwright, API testing, SQL, CI. **Developer giỏi tự test code của mình.**

Câu hỏi diễn giả gợi mở: developer test nhiều cỡ nào so với QA? Quyết định tự động hoá cái gì ra sao? AI có đang thay đổi cách viết test không?

### 6.3. Hoạt động thảo luận

Story: *"As a student, I want to enrol in a course so that it appears in my timetable."* Yêu cầu: viết **một boundary case** và **một negative case**.

Gợi ý của diễn giả: hai sinh viên giành chỗ cuối cùng cùng lúc; trùng lịch; session hết hạn.

---

## 7. Phụ lục

### 7.1. Synthetic monitoring

"Người dùng ảo" chạy **theo lịch từ nhiều địa điểm**, gửi request vào hệ thống thật, kiểm tra đúng và nhanh, rồi **cảnh báo trước khi khách hàng phát hiện**.

![Các probe ở nhiều nơi gửi request theo lịch, kiểm tra và cảnh báo khi fail](guest_lecture_images/synthetic-monitoring.svg)

| Loại | Khác nhau ở đâu |
| --- | --- |
| Real user monitoring | Đo phiên của người dùng thật |
| Synthetic monitoring | Tự tạo traffic nhẹ, liên tục, để biết hệ thống còn sống |
| Load testing | Ép môi trường test đến giới hạn, khi cần |

Công cụ: Grafana Cloud Synthetic Monitoring, New Relic Synthetics.

### 7.2. TDD (Test-Driven Development)

```text
   ┌──► 🔴 RED       viết test trước, nó fail vì chưa có code
   │         ↓
   │    🟢 GREEN     viết code ít nhất đủ để pass
   │         ↓
   └─── 🔵 REFACTOR  dọn code, test vẫn xanh
```

Test fail chứng minh nó **bắt được lỗi**. Test pass chứng minh tính năng **đã xong**.

---

## 8. Dùng cho Assignment 3

### 8.1. ⚠️ Đừng nhầm hai bài tập

Trong repo có một bài tập **Logout** (nhóm 3–4 người, 2 tuần, state diagram + decision table). Đó là bài diễn giả nêu trong buổi nói, **khác** với yêu cầu trong [A3_Requirements.md](A3_Requirements.md):

| A3 của bạn yêu cầu | Chi tiết |
| --- | --- |
| Test case | **3 chức năng chính** của project nhóm bạn, mỗi test case có **2 bộ data (valid và invalid)**, không trùng chức năng với đồng đội |
| Reflection (cá nhân) | Introduction, What you learned, Overall impressions, Conclusion; có tên; **tối đa 1 trang** |

### 8.2. Áp dụng bài giảng vào phần test case

1. Với mỗi chức năng, liệt kê AC hoặc requirement trước.
2. Dùng **equivalence partitioning** để chọn data valid và invalid.
3. Thêm **boundary** ở chỗ có giới hạn (độ dài, số lượng, ngày tháng).
4. Ghi đủ: ID, requirement liên quan, preconditions, test data, steps, expected result.
5. Expected result phải cụ thể: đúng trang nào, đúng dòng chữ nào. Không viết "works correctly".
6. Kẻ bảng traceability: requirement → test case ID.

Mẫu (ví dụ đăng ký môn, đổi sang chức năng của bạn):

| Field | Nội dung |
| --- | --- |
| Test case ID | TC-ENR-02 |
| Requirement | Sinh viên chỉ đăng ký được môn còn chỗ |
| Preconditions | Đã đăng nhập; chưa đăng ký môn này |
| Test data (valid) | Môn `SEF101` còn 1 chỗ |
| Test data (invalid) | Môn `SEF101` còn 0 chỗ |
| Steps | 1. Mở trang môn học  2. Bấm **Enrol** |
| Expected (valid) | Môn xuất hiện trong timetable, số chỗ còn 0 |
| Expected (invalid) | Hiện "Course full", sinh viên không được đăng ký |

### 8.3. Gợi ý để viết reflection

Reflection nên là suy nghĩ **của bạn**. Dưới đây là nguyên liệu và câu hỏi để tự trả lời.

| Mục | Câu hỏi tự hỏi mình |
| --- | --- |
| Introduction | Ai nói, chủ đề gì, ý chính trong một câu? |
| What you learned | Chọn 2–3 trong các ý dưới. Trước buổi này bạn nghĩ khác thế nào? |
| Overall impressions | Điều gì thuyết phục bạn? Điều gì khó theo hoặc bạn muốn hỏi thêm? |
| Conclusion | Bạn sẽ làm gì khác trong project A1–A3 hoặc sau này đi làm? |

Các ý đáng chọn:

- Testing là việc của cả team và bắt đầu từ requirement (mục 3).
- Câu chuyện rate limit: code chạy đúng như viết vẫn có thể sai (mục 1.1).
- Test design trước test case (mục 4.1–4.2).
- Normal / abnormal / boundary (mục 4.6).
- Automation và manual bổ sung cho nhau (mục 4.9).

> Mẹo: nối một ý với **một tình huống cụ thể trong project của bạn** thì bài sẽ thật và khác bài người khác.

---

## 9. Bảng thuật ngữ

| Thuật ngữ | Nghĩa ngắn gọn |
| --- | --- |
| Acceptance Criteria (AC) | Điều kiện để một story được coi là đạt |
| Backlog | Danh sách việc cần làm của team |
| Epic → Feature → Story → Task | Việc lớn chia nhỏ dần |
| Happy path | Luồng mọi thứ đều suôn sẻ |
| Regression | Kiểm tra cái cũ còn chạy sau khi thay đổi |
| UAT | User Acceptance Testing |
| Stub / Mock | Đồ đóng thế: trả lời sẵn / kiểm tra cách bị gọi |
| SUT | System Under Test |
| E2E | End-to-end, test cả hành trình |
| CI | Tự động build và test mỗi khi có thay đổi |
| Flaky test | Test lúc pass lúc fail dù code không đổi |
| Token / OAuth2 / PKCE | Vé xác thực / chuẩn uỷ quyền đăng nhập / lớp bảo vệ cho bước đổi code lấy token |
| Rate limit | Giới hạn số request trong một khoảng thời gian |
| Traceability | Lần được từ requirement đến test và ngược lại |
