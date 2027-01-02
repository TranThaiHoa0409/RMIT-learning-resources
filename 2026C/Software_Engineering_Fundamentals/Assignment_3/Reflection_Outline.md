# Reflection Outline: Guest Lecture "Software Testing in Industry"

**Name:** Tran Thai Hoa
**Speaker:** Vu Hoang Viet, Solution Architect, Panasonic R&D Center Vietnam
**Giới hạn:** 1 trang. Nhắm khoảng 350–450 từ.

> Gạch đầu dòng tiếng Anh là ý lấy từ bài giảng, hãy viết lại thành câu của bạn.
> Dòng **✍️** là phần chỉ bạn trả lời được. Xoá các ghi chú tiếng Việt trước khi nộp.

---

## 1. Introduction (~60 từ)

- Guest lecture on software testing in industry, by Vu Hoang Viet.
- Main argument: testing is not a phase after coding; it happens at every step and the whole team owns it.
- The talk follows one small app from requirement to automated test.

✍️ Trước buổi này bạn nghĩ testing là gì?

## 2. What I learned (~200 từ)

Ba ý, mỗi ý một đoạn ngắn: **ý của diễn giả → ví dụ → nó thay đổi gì với bạn**.

### Takeaway 1: Correct code can still be wrong

- Go-live story: a per-IP request limit blocked a whole office building sharing one IP address.
- The code did what it was written to do; testing never covered that case.

✍️ Trong project của bạn, có tình huống người dùng thật nào bạn chưa nghĩ tới?

### Takeaway 2: Testing starts at the requirement

- Testable Acceptance Criteria come first; test cases are written before the code.
- Test design decides *what* and *why*; test cases describe *how*.

✍️ Có requirement nào ở A1/A2 mà giờ bạn thấy mơ hồ, khó test?

### Takeaway 3: Choose cases with techniques, not guesses

- Normal, abnormal and boundary cases; equivalence partitioning; state transition.
- Example: with 60 s clock skew, a token expired 59 s ago is accepted, 61 s ago is rejected.

✍️ Bạn đã dùng kỹ thuật nào khi viết test case cho A3? Cho một ví dụ thật.

## 3. Overall impressions (~80 từ)

✍️ Chọn và trả lời bằng cảm nhận thật của bạn:

- Phần nào thuyết phục nhất? Vì sao?
- Phần nào khó theo hoặc bạn muốn được giải thích thêm? (automation, Playwright, k6, OAuth2...)
- Còn câu hỏi nào bạn muốn hỏi diễn giả?

## 4. Conclusion (~50 từ)

- Restate the main idea in your own words.

✍️ Một việc cụ thể bạn sẽ làm khác từ bây giờ.

---

## Kiểm tra trước khi nộp

- [ ] Có tên
- [ ] Đủ 4 phần: Introduction, What I learned, Overall impressions, Conclusion
- [ ] Không quá 1 trang
- [ ] Có ít nhất một ví dụ từ project của bạn
- [ ] Đã xoá hết ghi chú và dấu ✍️
- [ ] Nộp chung với test case lên Turnitin

Chi tiết bài giảng: [Guest_Lecture_Notes.md](Guest_Lecture_Notes.md)
