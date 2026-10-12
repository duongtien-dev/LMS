const fs=require('fs');
const files=[
'app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/course-progress-button.tsx',
'app/(courses)/courses/[courseId]/chapters/[chapterId]/_components/course-purchase-button.tsx',
'app/(dashboard)/(routes)/teacher/courses/[courseId]/_components/attachment-form.tsx',
'app/(dashboard)/(routes)/teacher/courses/[courseId]/_components/certificate-manager.tsx',
'app/(dashboard)/(routes)/teacher/courses/[courseId]/_components/final-exam-manager.tsx',
'app/(dashboard)/(routes)/teacher/courses/[courseId]/certificates/_components/certificate-template-form.tsx',
'app/(dashboard)/(routes)/teacher/courses/[courseId]/final-exams/[finalExamId]/_components/final-exam-questions-form.tsx',
'components/assignments/create-assignment-form.tsx',
'components/video/enhanced-video-player.tsx',
'components/video/interactive-video-player.tsx',
'components/video/video-player-with-notes.tsx'
];
const re=/toast\.(success|error)\(\s*"[A-Z]/;
for(const f of files){
  try{
    const lines=fs.readFileSync(f,'utf8').split(/\r?\n/);
    const hits=[];
    lines.forEach((l,i)=>{ if(re.test(l)) hits.push((i+1)+': '+l.trim()); });
    console.log('=== '+f+(fs.readFileSync(f,'utf8').includes('next-intl')?' [HAS_INTL]':' [NO_INTL]'));
    hits.forEach(h=>console.log('   '+h));
  }catch(e){console.log('MISS '+f);}
}
