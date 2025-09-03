export interface DiaryEntry {
    date: string;        // YYYY-MM-DD
    content: string;     // text (MVP có thể rỗng vẫn coi là “có entry” hoặc bạn chọn remove)
    lastUpdated: number; // epoch ms
}
