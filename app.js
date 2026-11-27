import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://aqjnziohauffabqwnlyl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_7t_Ed8FIKYYVMtcg8WIqQQ_8XMMc7n3";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const entriesList = document.getElementById("entriesList");
const entriesCount = document.getElementById("entriesCount");

function formatCategoryWithDuration(category, duration) {
  return duration ? `${category} • ${duration}` : category;
}

function splitCategoryAndDuration(rawCategory) {
  if (!rawCategory) return { category: "عام", duration: "" };
  const parts = rawCategory.split(" • ");
  return {
    category: parts[0] || "عام",
    duration: parts[1] || ""
  };
}

async function loadGuide() {
  const { data, error } = await supabase
    .from("scout_lessons")
    .select("*")
    .order("id", { ascending: false });

  if (error) {
    console.error(error.message);
    entriesList.innerHTML = `<div class="empty">تعذر تحميل الدليل حالياً.</div>`;
    return;
  }

  const rows = data || [];
  entriesCount.textContent = `${rows.length} سجلات`;
  entriesList.innerHTML = "";

  if (rows.length === 0) {
    entriesList.innerHTML = `<div class="empty">لا توجد سجلات في الدليل بعد. أضف أول اجتماع أو درس من الأعلى.</div>`;
    return;
  }

  rows.forEach((item) => {
    const info = splitCategoryAndDuration(item.category);
    const card = document.createElement("article");
    card.className = "entry-card";
    card.innerHTML = `
      <div class="entry-meta">
        <span class="meta-tag">${info.category}</span>
        ${info.duration ? `<span class="meta-time">المدة: ${info.duration}</span>` : ""}
      </div>
      <div class="entry-title">${item.title}</div>
      ${item.notes ? `<div class="entry-notes">${item.notes}</div>` : ""}
    `;
    entriesList.appendChild(card);
  });
}

document.getElementById("addEntryBtn").addEventListener("click", async () => {
  const title = document.getElementById("lessonTitle").value.trim();
  const category = document.getElementById("lessonCategory").value;
  const duration = document.getElementById("sessionDuration").value.trim();
  const notes = document.getElementById("lessonNotes").value.trim();

  if (!title) {
    alert("اكتب موضوع اليوم أو الدرس أولاً.");
    return;
  }

  const combinedCategory = formatCategoryWithDuration(category, duration);

  const { error } = await supabase
    .from("scout_lessons")
    .insert([{ title, category: combinedCategory, notes }]);

  if (error) {
    alert("حصل خطأ أثناء النشر: " + error.message);
    return;
  }

  document.getElementById("lessonTitle").value = "";
  document.getElementById("sessionDuration").value = "";
  document.getElementById("lessonNotes").value = "";
  document.getElementById("lessonCategory").value = "ثقافي";

  await loadGuide();
});

loadGuide();