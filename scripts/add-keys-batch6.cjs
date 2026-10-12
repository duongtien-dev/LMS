const fs=require('fs');
function addKeys(file, obj){
  const d=JSON.parse(fs.readFileSync(file,'utf8'));
  Object.assign(d, obj);
  fs.writeFileSync(file, JSON.stringify(d,null,2));
  console.log('keys ok '+file);
}
addKeys('locales/en/teacher.json', {
  chapter_forms: { updated:'Chapter updated', failed:'Something went wrong', published:'Chapter published', unpublished:'Chapter unpublished', deleted:'Chapter deleted', publish:'Publish', unpublish:'Unpublish', title_label:'Chapter title', title_placeholder:'Intro placeholder', title_edit:'Edit title', desc_label:'Chapter description', desc_edit:'Edit description', desc_empty:'No description', cancel:'Cancel', save:'Save' },
  quiz_forms: { title_label:'Quiz title', title_updated:'Quiz title updated', title_failed:'Failed to update quiz title', edit:'Edit title', cancel:'Cancel', save:'Save' }
});
addKeys('locales/vi/teacher.json', {
  chapter_forms: { updated:'Đã cập nhật chương', failed:'Đã có lỗi xảy ra', published:'Đã xuất bản chương', unpublished:'Đã gỡ xuất bản chương', deleted:'Đã xóa chương', publish:'Xuất bản', unpublish:'Gỡ xuất bản', title_label:'Tiêu đề chương', title_placeholder:'Ví dụ tiêu đề chương', title_edit:'Sửa tiêu đề', desc_label:'Mô tả chương', desc_edit:'Sửa mô tả', desc_empty:'Chưa có mô tả', cancel:'Hủy', save:'Lưu' },
  quiz_forms: { title_label:'Tiêu đề trắc nghiệm', title_updated:'Đã cập nhật tiêu đề trắc nghiệm', title_failed:'Cập nhật tiêu đề thất bại', edit:'Sửa tiêu đề', cancel:'Hủy', save:'Lưu' }
});
