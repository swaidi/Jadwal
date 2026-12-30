// Interface text in English and Arabic. {name}-style placeholders are filled by t().
export const STR = {
  en: {
    app_title:"Jadwal", edit_plan:"Edit plan", lang_toggle:"العربية", elder_on:"Elderly mode: On", elder_off:"Elderly mode: Off",
    prev_week:"‹ Week", next_week:"Week ›", prev_day:"‹ Previous day", next_day:"Next day ›", today:"Today", today_prefix:"Today · ",
    coverage:"{a} – {b} · reported doses",
    tags_html:'Tags: <span class="tag rep">Reported</span> instruction you reported from the prescription · <span class="tag pref">Your time</span> timing you chose · <span class="tag conf">Confirmed</span> you marked it as confirmed by your clinician · <span class="tag unc">Unconfirmed</span> must be confirmed before relying on it.',
    data_foot:"Data is stored only on this phone. Uninstalling the app deletes it.",
    update_app:"Update app", version:"Version {v}",
    c_taken:"{n} taken", c_open:"{n} not logged", c_skipped:"{n} skipped", c_flag:"{n} need confirmation or held",
    st_taken:"Taken", st_skipped:"Skipped", st_held:"Held by clinician", st_nodose:"No dose per reported plan", st_confirm:"Needs confirmation",
    sh_taken:"✓ Taken", sh_skipped:"Skipped", sh_held:"Held", sh_nodose:"No dose", sh_confirm:"Confirm",
    mark_taken_html:"Mark<br>taken", aria_mark:"Mark {name} {dose} as taken", aria_show:"Show details for {name}", aria_hide:"Hide details for {name}", aria_status:"{name} status",
    logged_at:"Logged at {t}", next_line:"Next to log · check the label first", next_detail:"Next dose to log today. Check the label before you take it.",
    not_logged_note:"Not logged yet. An unlogged dose is not counted as missed.", rem_off_med:"Reminders are off for this medicine.",
    tag_rep:"Reported", tag_pref:"Your time", tag_conf:"Confirmed", tag_unc:"Unconfirmed", no_note:"(no note)",
    actual_time:"Actual time taken", notes:"Notes", notes_ph:"Food, side effects, questions for your clinician",
    none_scheduled:"No medicines are scheduled on this day in your plan.", no_dose:"No dose", confirm_fallback:"CONFIRM WITH PRESCRIBER",
    unnamed:"Unnamed medicine", medicine:"Medicine",
    el_took:"I took it", el_skip:"Skip", el_undo:"Undo", el_taken_at:"Taken at {t}", el_taken:"Taken", el_skipped:"Skipped", el_held:"Held by clinician",
    el_nodose:"No dose today", el_unknown:"Ask your doctor before taking", el_next:"Next medicine",
    rb_web:"Reminders work only in the installed Android app.",
    rb_off_html:"<b>Reminders are off.</b> Turn them on in Edit plan.",
    rb_notif_html:"<b>Notifications are off.</b> Alerts cannot appear.", allow_notif:"Allow notifications",
    rb_overlay:"To show the alert over other apps, turn on “Display over other apps” for Jadwal.", allow_overlay:"Allow covering the screen",
    rb_fs:"To show the alert on the lock screen, allow full-screen notifications for Jadwal.", allow_fs:"Allow full-screen alerts",
    rb_exact_html:"<b>Exact alarms are off.</b> Alerts may arrive late. Allow “Alarms & reminders” for Jadwal in Settings.",
    rb_error_html:"<b>Alerts could not be set:</b> {e}", try_again:"Try again",
    rb_on_html:"<b>Alerts on.</b> Full-screen alert at each dose time; it returns every {n} min until you press Taken or Skip.",
    rb_until:" Set through {d}; open the app every few days to extend.", rb_none:" Nothing is due in the next few days.",
    al_confirm_title:"{name}: confirm today's dose", al_confirm_body:"Your plan has no confirmed dose for {name} today. Check with your prescriber before taking it.",
    al_body_end:"Check the label, then press Taken.", al_no_dose:"No confirmed dose",
    n_taken:"Taken", n_skip:"Skip", n_snooze:"Snooze {n} min", n_snooze_short:"Snooze", n_header:"MEDICATION REMINDER", n_check:"Check the label before you take it.",
    n_due:"due now", n_notlogged:"not logged yet", n_open:"Open Jadwal", n_ok:"OK", n_prefix:"Reminder: ",
    ed_title:"Edit plan",
    ed_reminders:"Reminders", ed_rem_on:"Reminders on", ed_rep:"Repeat every (minutes)", ed_stop:"Stop repeating after (minutes)",
    ed_rem_intro:"At each dose time a full-screen alert appears. It comes back every repeat interval until you press Taken or Skip, or log the dose in the app. Snooze brings it back after the same interval. No alert is sent on a “No dose” day.",
    ed_cov:"Tracker coverage", ed_first:"First day", ed_last:"Last day", ed_newmed:"New medicine", ed_name:"Name", ed_gen:"Generic name and role",
    ed_time:"Time (reminder time)", ed_slot:"Time label (e.g. Breakfast)", ed_color:"Color", ed_remmed:"Reminders for this medicine",
    ed_ins:"Instruction note (e.g. take with food)", ed_pref:"Your timing note", ed_open:"Unconfirmed point", ed_tc:"Timing and instruction notes are confirmed by my clinician",
    ed_steps:"Dose steps", ed_remove_step:"Remove step", ed_step:"Step {n}", ed_from:"From", ed_to:"To (blank = ongoing)", ed_pattern:"Pattern",
    ed_d0alt:"Dose on first day", ed_d1alt:"Dose on next day (or “No dose”)", ed_dconfirm:"Label shown instead of a dose", ed_dose:"Dose (e.g. 150 mg)",
    ed_source:"Source", ed_note:"Note shown on the tracker", ed_add_step:"+ Add dose step", ed_remove:"Remove", ed_keep:"Keep",
    ed_remove_q:"Remove {name} from the plan? Its past log entries stay saved but will not be shown.", ed_this_med:"this medicine",
    ed_remove_med:"Remove medicine", ed_add_med:"+ Add medicine", ed_save:"Save plan", ed_cancel:"Cancel",
    ed_data_note:"",
    col_teal:"Teal", col_blue:"Blue", col_orange:"Orange", col_purple:"Purple", col_rose:"Rose", col_slate:"Slate",
    src_reported:"Reported instruction", src_confirmed:"Confirmed by clinician", src_unconfirmed:"Unconfirmed",
    pat_daily:"Same dose every day", pat_alternate:"Alternate days", pat_confirm:"Needs confirmation (no dose shown)",
    v_cov_need:"Tracker coverage needs a first and last day.", v_cov_order:"Tracker coverage: the last day is before the first day.", v_cov_long:"Tracker coverage is limited to two years.",
    v_rep:"Reminders: repeat every 1 to 240 minutes.", v_stop:"Reminders: stop repeating after 0 to 720 minutes.", v_nomed:"Add at least one medicine.",
    v_name:"{m}: enter a name.", v_time:"{m}: enter a time, or turn off reminders for this medicine.", v_nosteps:"{m}: add at least one dose step.",
    v_start:"{m}, step {n}: enter a start date.", v_endinv:"{m}, step {n}: the end date is not valid.", v_endbefore:"{m}, step {n}: the end date is before the start date.",
    v_dose:"{m}, step {n}: enter a dose.", v_dose2:"{m}, step {n}: enter the next-day dose, or “No dose”.", v_overlap:"{m}: steps {a} and {b} overlap in dates.", v_medn:"Medicine {n}",
    err_read:"Could not read saved data: {e}", err_save:"Could not save: {e}", err_plan:"Could not save the plan: {e}"
  },
  ar: {
    app_title:"جدول", edit_plan:"تعديل الخطة", lang_toggle:"English", elder_on:"وضع كبار السن: مُفعّل", elder_off:"وضع كبار السن: متوقف",
    prev_week:"الأسبوع السابق", next_week:"الأسبوع التالي", prev_day:"اليوم السابق", next_day:"اليوم التالي", today:"اليوم", today_prefix:"اليوم · ",
    coverage:"{a} – {b} · الجرعات كما أبلغت عنها",
    tags_html:'الوسوم: <span class="tag rep">مُبلَّغ</span> تعليمات أبلغت عنها من الوصفة · <span class="tag pref">وقتك</span> توقيت اخترته · <span class="tag conf">مؤكد</span> أكّده طبيبك · <span class="tag unc">غير مؤكد</span> يجب تأكيده قبل الاعتماد عليه.',
    data_foot:"تُحفظ البيانات على هذا الهاتف فقط، وحذف التطبيق يحذفها.",
    update_app:"تحديث التطبيق", version:"الإصدار {v}",
    c_taken:"{n} مأخوذة", c_open:"{n} غير مسجلة", c_skipped:"{n} متخطاة", c_flag:"{n} تحتاج تأكيداً أو موقوفة",
    st_taken:"أُخذت", st_skipped:"تم التخطي", st_held:"أوقفها الطبيب", st_nodose:"لا جرعة حسب الخطة", st_confirm:"تحتاج تأكيداً",
    sh_taken:"✓ أُخذت", sh_skipped:"متخطاة", sh_held:"موقوفة", sh_nodose:"لا جرعة", sh_confirm:"للتأكيد",
    mark_taken_html:"سجّل<br>الأخذ", aria_mark:"تسجيل أخذ {name} {dose}", aria_show:"عرض تفاصيل {name}", aria_hide:"إخفاء تفاصيل {name}", aria_status:"حالة {name}",
    logged_at:"سُجّل الساعة {t}", next_line:"التالي للتسجيل · تحقق من العبوة أولاً", next_detail:"الجرعة التالية لليوم. تحقق من العبوة قبل أخذها.",
    not_logged_note:"لم تُسجّل بعد. الجرعة غير المسجلة لا تُحسب فائتة.", rem_off_med:"التنبيهات متوقفة لهذا الدواء.",
    tag_rep:"مُبلَّغ", tag_pref:"وقتك", tag_conf:"مؤكد", tag_unc:"غير مؤكد", no_note:"(بدون ملاحظة)",
    actual_time:"الوقت الفعلي للأخذ", notes:"ملاحظات", notes_ph:"الطعام، الأعراض الجانبية، أسئلة لطبيبك",
    none_scheduled:"لا توجد أدوية مجدولة في هذا اليوم ضمن خطتك.", no_dose:"لا جرعة", confirm_fallback:"أكّد مع الطبيب",
    unnamed:"دواء بدون اسم", medicine:"دواء",
    el_took:"أخذت الدواء", el_skip:"تخطي", el_undo:"تراجع", el_taken_at:"أُخذ الساعة {t}", el_taken:"أُخذ", el_skipped:"تم التخطي", el_held:"أوقفه الطبيب",
    el_nodose:"لا جرعة اليوم", el_unknown:"اسأل طبيبك قبل أخذه", el_next:"الدواء التالي",
    rb_web:"التنبيهات تعمل فقط في تطبيق أندرويد المثبّت.",
    rb_off_html:"<b>التنبيهات متوقفة.</b> فعّلها من «تعديل الخطة».",
    rb_notif_html:"<b>الإشعارات متوقفة.</b> لن تظهر التنبيهات.", allow_notif:"السماح بالإشعارات",
    rb_overlay:"لإظهار التنبيه فوق التطبيقات الأخرى، فعّل «الظهور فوق التطبيقات الأخرى» لتطبيق جدول.", allow_overlay:"السماح بتغطية الشاشة",
    rb_fs:"لإظهار التنبيه على شاشة القفل، اسمح بإشعارات ملء الشاشة لتطبيق جدول.", allow_fs:"السماح بتنبيهات ملء الشاشة",
    rb_exact_html:"<b>المنبهات الدقيقة متوقفة.</b> قد تتأخر التنبيهات. اسمح بـ«المنبهات والتذكيرات» لتطبيق جدول من الإعدادات.",
    rb_error_html:"<b>تعذّر ضبط التنبيهات:</b> {e}", try_again:"إعادة المحاولة",
    rb_on_html:"<b>التنبيهات مفعّلة.</b> يظهر تنبيه بملء الشاشة في وقت كل جرعة، ويتكرر كل {n} دقيقة حتى تضغط «أُخذت» أو «تخطي».",
    rb_until:" مضبوطة حتى {d}؛ افتح التطبيق كل بضعة أيام لتمديدها.", rb_none:" لا توجد جرعات خلال الأيام القادمة.",
    al_confirm_title:"{name}: أكّد جرعة اليوم", al_confirm_body:"لا توجد جرعة مؤكدة لـ{name} اليوم في خطتك. راجع طبيبك قبل أخذه.",
    al_body_end:"تحقق من العبوة، ثم اضغط «أُخذت».", al_no_dose:"لا جرعة مؤكدة",
    n_taken:"أُخذت", n_skip:"تخطي", n_snooze:"تأجيل {n} د", n_snooze_short:"تأجيل", n_header:"تذكير بالدواء", n_check:"تحقق من العبوة قبل أخذه.",
    n_due:"حان الآن", n_notlogged:"لم يُسجّل بعد", n_open:"فتح تطبيق جدول", n_ok:"حسناً", n_prefix:"تذكير: ",
    ed_title:"تعديل الخطة",
    ed_reminders:"التنبيهات", ed_rem_on:"تفعيل التنبيهات", ed_rep:"التكرار كل (دقيقة)", ed_stop:"إيقاف التكرار بعد (دقيقة)",
    ed_rem_intro:"في وقت كل جرعة يظهر تنبيه بملء الشاشة، ويعود بعد كل فترة تكرار حتى تضغط «أُخذت» أو «تخطي» أو تسجّل الجرعة في التطبيق. زر التأجيل يعيده بعد الفترة نفسها. لا يُرسل تنبيه في يوم «لا جرعة».",
    ed_cov:"مدة المتتبع", ed_first:"اليوم الأول", ed_last:"اليوم الأخير", ed_newmed:"دواء جديد", ed_name:"الاسم", ed_gen:"الاسم العلمي والدور",
    ed_time:"الوقت (وقت التنبيه)", ed_slot:"تسمية الوقت (مثل: الإفطار)", ed_color:"اللون", ed_remmed:"تنبيهات لهذا الدواء",
    ed_ins:"ملاحظة التعليمات (مثل: مع الطعام)", ed_pref:"ملاحظة التوقيت الخاصة بك", ed_open:"نقطة غير مؤكدة", ed_tc:"التوقيت والتعليمات مؤكدة من طبيبي",
    ed_steps:"خطوات الجرعة", ed_remove_step:"حذف الخطوة", ed_step:"الخطوة {n}", ed_from:"من", ed_to:"إلى (فارغ = مستمر)", ed_pattern:"النمط",
    ed_d0alt:"جرعة اليوم الأول", ed_d1alt:"جرعة اليوم التالي (أو «لا جرعة»)", ed_dconfirm:"النص المعروض بدلاً من الجرعة", ed_dose:"الجرعة (مثل: 150 mg)",
    ed_source:"المصدر", ed_note:"ملاحظة تظهر في المتتبع", ed_add_step:"+ إضافة خطوة جرعة", ed_remove:"حذف", ed_keep:"إبقاء",
    ed_remove_q:"حذف {name} من الخطة؟ تبقى سجلاته السابقة محفوظة لكنها لن تظهر.", ed_this_med:"هذا الدواء",
    ed_remove_med:"حذف الدواء", ed_add_med:"+ إضافة دواء", ed_save:"حفظ الخطة", ed_cancel:"إلغاء",
    ed_data_note:"الحقول تعرض النص كما هو محفوظ. النصوص الأصلية بالإنجليزية تظهر مترجمة في الشاشة الرئيسية.",
    col_teal:"فيروزي", col_blue:"أزرق", col_orange:"برتقالي", col_purple:"بنفسجي", col_rose:"وردي", col_slate:"رمادي",
    src_reported:"تعليمات مُبلَّغ عنها", src_confirmed:"مؤكدة من الطبيب", src_unconfirmed:"غير مؤكدة",
    pat_daily:"نفس الجرعة يومياً", pat_alternate:"بالتناوب يوماً بعد يوم", pat_confirm:"تحتاج تأكيداً (بدون جرعة)",
    v_cov_need:"مدة المتتبع تحتاج يوماً أولاً ويوماً أخيراً.", v_cov_order:"مدة المتتبع: اليوم الأخير قبل اليوم الأول.", v_cov_long:"مدة المتتبع لا تتجاوز سنتين.",
    v_rep:"التنبيهات: التكرار من 1 إلى 240 دقيقة.", v_stop:"التنبيهات: إيقاف التكرار من 0 إلى 720 دقيقة.", v_nomed:"أضف دواءً واحداً على الأقل.",
    v_name:"{m}: أدخل الاسم.", v_time:"{m}: أدخل الوقت، أو أوقف التنبيهات لهذا الدواء.", v_nosteps:"{m}: أضف خطوة جرعة واحدة على الأقل.",
    v_start:"{m}، الخطوة {n}: أدخل تاريخ البداية.", v_endinv:"{m}، الخطوة {n}: تاريخ النهاية غير صحيح.", v_endbefore:"{m}، الخطوة {n}: تاريخ النهاية قبل تاريخ البداية.",
    v_dose:"{m}، الخطوة {n}: أدخل الجرعة.", v_dose2:"{m}، الخطوة {n}: أدخل جرعة اليوم التالي، أو «لا جرعة».", v_overlap:"{m}: الخطوتان {a} و{b} متداخلتان في التواريخ.", v_medn:"الدواء {n}",
    err_read:"تعذّرت قراءة البيانات المحفوظة: {e}", err_save:"تعذّر الحفظ: {e}", err_plan:"تعذّر حفظ الخطة: {e}"
  }
};

// Arabic display text for common time labels. Text people type themselves is shown as typed.
export const DATA_AR = {
  "Morning":"الصباح", "Breakfast":"الإفطار", "Lunch":"الغداء", "Dinner":"العشاء", "Evening":"المساء", "Bedtime":"وقت النوم"
};

// Build 4: notes after alerts, My Notes screen and physician report.
Object.assign(STR.en, {
  notes_btn:"📋 My Notes", saved_toast:"Saved ✓", back:"← Back",
  mn_title:"My Notes", mn_period:"Period", p_week:"This week", p_two:"Last 2 weeks", p_all:"All", p_custom:"Custom", mn_from:"From", mn_to:"To",
  mn_med:"Medicine", mn_all_meds:"All medicines", mn_action:"Action", a_all:"All actions", a_taken:"Taken", a_skip:"Skipped", a_snooze:"Snoozed", a_note:"Note",
  mn_notes_only:"Notes only", mn_summary:"Summary", mn_timeline:"Timeline",
  sum_med:"Medicine", sum_taken:"Taken", sum_skipped:"Skipped", sum_snoozed:"Snoozed", sum_open:"Not logged",
  sum_snooze_detail:"{d} doses ({p} presses)", sum_note:"Snoozed counts doses snoozed at least once; total presses in brackets. “Not logged” means no entry was made; it does not mean the dose was missed.",
  mn_empty:"Nothing recorded for this selection.", mn_play:"▶ Play", mn_stop:"■ Stop", mn_voice:"Voice note {d}", mn_from_panel:"typed in the notification", mn_audio_missing:"Voice note file not found",
  mn_share:"📤 Share for physician", sh_lang_q:"Report language?", sh_en:"📄 English", sh_ar:"📄 العربية",
  sh_zip_q:"Include the voice notes?", sh_zip_hint:"{n} voice notes in this period. A ZIP file holds the PDF and the audio files together.",
  sh_pdf_only:"📄 PDF only", sh_zip:"🗜 PDF + voice notes (ZIP)", sh_making:"Creating the report…", sh_ready:"Report ready ✓", sh_web:"Sharing works only in the installed Android app.", sh_fail:"Could not create the report: {e}",
  sh_chooser:"Share medication report",
  rp_title:"Medication report", rp_period:"Period: {a} – {b}", rp_created:"Created {d} from the Jadwal app.",
  rp_disclaimer:"Doses below are the patient's reported plan. Items marked “Unconfirmed” have not been confirmed by a clinician. “Not logged” means no entry was made; it does not mean the dose was missed.",
  rp_meds:"Medicines and reported doses", rp_daily:"{d} daily", rp_alt:"Alternating {a} / {b}", rp_ongoing:"ongoing",
  rp_confirm:"Unconfirmed: no confirmed dose. Confirm with prescriber.",
  rp_src_reported:"Reported plan (not confirmed by a clinician)", rp_src_confirmed:"Marked by the patient as confirmed by a clinician", rp_src_unconfirmed:"Unconfirmed",
  rp_time:"Scheduled time {t}", rp_summary:"Adherence summary", rp_notes:"Notes and actions", rp_no_entries:"No entries in this period.",
  rp_col_when:"Date and time", rp_col_med:"Medicine", rp_col_dose:"Dose", rp_col_action:"Action", rp_col_note:"Note",
  rp_voice:"Voice note ({d})", rp_file:"file {f}", rp_not_attached:"audio not attached",
  rp_page:"Page {n}", rp_footer:"Generated by Jadwal. Doses are the patient's reported plan, not a prescription.",
  n_addnote:"Add note", n_saved_action:"{action} saved", n_skipped:"Skipped", n_snoozed:"Snoozed", n_addnote_q:"Add a note?", n_speak:"Speak", n_type:"Type", n_nonote:"No note",
  n_autoclose:"Closes by itself in 30 seconds. Your answer is already saved.", n_type_title:"Type your note", n_save:"Save", n_back:"Back",
  n_mic_denied:"Microphone not allowed. You can type a note instead.", n_speak_title:"Record a voice note",
  n_speak_hint:"Hold the button while you speak, or tap once to start and again to stop. Up to 2 minutes.",
  n_rec_start:"Hold or tap to record", n_rec_tapstop:"Recording… tap to stop", n_rec_holding:"Recording… release to stop", n_rec_failed:"Could not start recording.",
  n_rec_short:"Too short. Try again.", n_rec_done:"Voice note recorded", n_play:"Play", n_stop:"Stop", n_rerecord:"Re-record", n_delete:"Delete", n_saved:"Saved"
});
Object.assign(STR.ar, {
  notes_btn:"📋 ملاحظاتي", saved_toast:"تم الحفظ ✓", back:"→ رجوع",
  mn_title:"ملاحظاتي", mn_period:"الفترة", p_week:"هذا الأسبوع", p_two:"آخر أسبوعين", p_all:"الكل", p_custom:"مخصصة", mn_from:"من", mn_to:"إلى",
  mn_med:"الدواء", mn_all_meds:"كل الأدوية", mn_action:"الإجراء", a_all:"كل الإجراءات", a_taken:"أُخذت", a_skip:"تم التخطي", a_snooze:"مؤجلة", a_note:"ملاحظة",
  mn_notes_only:"الملاحظات فقط", mn_summary:"الملخص", mn_timeline:"السجل الزمني",
  sum_med:"الدواء", sum_taken:"أُخذت", sum_skipped:"متخطاة", sum_snoozed:"مؤجلة", sum_open:"غير مسجلة",
  sum_snooze_detail:"{d} جرعات ({p} ضغطات)", sum_note:"«مؤجلة» تعني الجرعات التي أُجّلت مرة واحدة على الأقل، وعدد الضغطات بين القوسين. «غير مسجلة» تعني أنه لم يُسجّل شيء، ولا تعني أن الجرعة فاتت.",
  mn_empty:"لا يوجد شيء مسجل لهذا الاختيار.", mn_play:"▶ تشغيل", mn_stop:"■ إيقاف", mn_voice:"ملاحظة صوتية {d}", mn_from_panel:"كُتبت من الإشعار", mn_audio_missing:"ملف الملاحظة الصوتية غير موجود",
  mn_share:"📤 مشاركة مع الطبيب", sh_lang_q:"لغة التقرير؟", sh_en:"📄 English", sh_ar:"📄 العربية",
  sh_zip_q:"تضمين الملاحظات الصوتية؟", sh_zip_hint:"توجد {n} ملاحظات صوتية في هذه الفترة. ملف ZIP يجمع ملف PDF والملفات الصوتية معاً.",
  sh_pdf_only:"📄 ملف PDF فقط", sh_zip:"🗜 PDF + الملاحظات الصوتية (ZIP)", sh_making:"جارٍ إنشاء التقرير…", sh_ready:"التقرير جاهز ✓", sh_web:"المشاركة تعمل فقط في تطبيق أندرويد المثبّت.", sh_fail:"تعذّر إنشاء التقرير: {e}",
  sh_chooser:"مشاركة تقرير الأدوية",
  rp_title:"تقرير الأدوية", rp_period:"الفترة: {a} – {b}", rp_created:"أُنشئ في {d} من تطبيق جدول.",
  rp_disclaimer:"الجرعات أدناه هي الخطة كما أبلغ عنها المريض. البنود الموسومة «غير مؤكد» لم يؤكدها طبيب. «غير مسجلة» تعني أنه لم يُسجّل شيء، ولا تعني أن الجرعة فاتت.",
  rp_meds:"الأدوية والجرعات المُبلّغ عنها", rp_daily:"{d} يومياً", rp_alt:"بالتناوب {a} / {b}", rp_ongoing:"مستمر",
  rp_confirm:"غير مؤكد: لا توجد جرعة مؤكدة. يجب التأكيد مع الطبيب.",
  rp_src_reported:"خطة مُبلّغ عنها (غير مؤكدة من طبيب)", rp_src_confirmed:"وسمها المريض بأنها مؤكدة من الطبيب", rp_src_unconfirmed:"غير مؤكد",
  rp_time:"الوقت المجدول {t}", rp_summary:"ملخص الالتزام", rp_notes:"الملاحظات والإجراءات", rp_no_entries:"لا توجد سجلات في هذه الفترة.",
  rp_col_when:"التاريخ والوقت", rp_col_med:"الدواء", rp_col_dose:"الجرعة", rp_col_action:"الإجراء", rp_col_note:"الملاحظة",
  rp_voice:"ملاحظة صوتية ({d})", rp_file:"الملف {f}", rp_not_attached:"الصوت غير مرفق",
  rp_page:"صفحة {n}", rp_footer:"أُنشئ بواسطة تطبيق جدول. الجرعات هي خطة المريض كما أبلغ عنها، وليست وصفة طبية.",
  n_addnote:"إضافة ملاحظة", n_saved_action:"تم حفظ «{action}»", n_skipped:"تم التخطي", n_snoozed:"تم التأجيل", n_addnote_q:"إضافة ملاحظة؟", n_speak:"تحدّث", n_type:"اكتب", n_nonote:"بدون ملاحظة",
  n_autoclose:"تُغلق تلقائياً بعد 30 ثانية. إجابتك محفوظة بالفعل.", n_type_title:"اكتب ملاحظتك", n_save:"حفظ", n_back:"رجوع",
  n_mic_denied:"الميكروفون غير مسموح. يمكنك كتابة ملاحظة بدلاً من ذلك.", n_speak_title:"تسجيل ملاحظة صوتية",
  n_speak_hint:"اضغط مطولاً على الزر أثناء الكلام، أو اضغط مرة للبدء ومرة للإيقاف. حتى دقيقتين.",
  n_rec_start:"اضغط مطولاً أو مرة للتسجيل", n_rec_tapstop:"جارٍ التسجيل… اضغط للإيقاف", n_rec_holding:"جارٍ التسجيل… ارفع إصبعك للإيقاف", n_rec_failed:"تعذّر بدء التسجيل.",
  n_rec_short:"قصيرة جداً. حاول مرة أخرى.", n_rec_done:"تم تسجيل الملاحظة الصوتية", n_play:"تشغيل", n_stop:"إيقاف", n_rerecord:"إعادة التسجيل", n_delete:"حذف", n_saved:"تم الحفظ"
});

// Build 5: backup and restore.
Object.assign(STR.en, {
  backup_btn:"💾 Backup",
  data_foot:"Data is stored only on this phone. Use 💾 Backup to keep a copy or to move it to a new phone.",
  bk_title:"Backup & restore", bk_none_yet:"💾 No backup yet.", bk_days_ago:"💾 Last backup {n} days ago.", bk_last:"Last backup: {d}",
  bk_explain:"A backup holds your plan, log, notes, voice notes and settings in one file. It contains health information, so keep it somewhere safe.",
  bk_web:"Backup works only in the installed Android app.",
  bk_create:"💾 Create backup", bk_restore:"📂 Restore from backup", bk_undo:"↩ Undo last restore ({d})",
  bk_pw_q:"Protect the backup with a password?", bk_pw_hint:"With a password, nobody can read the file without it. Without one, anyone who gets the file can read your plan and notes.",
  bk_use_pw:"🔒 Use a password", bk_no_pw:"📄 No password",
  bk_setpw:"Choose a password", bk_pw_warn:"⚠ If you forget this password, this backup cannot be opened by anyone, including you.",
  bk_pw1:"Password", bk_pw2:"Repeat password", bk_show:"Show password", bk_continue:"Continue →",
  bk_pw_short:"Use at least 6 characters.", bk_pw_mismatch:"The two passwords are different.",
  bk_dest_q:"Where should the backup go?", bk_dest_pw:"The file is protected with your password.", bk_dest_nopw:"The file is not password-protected.",
  bk_save_phone:"📁 Save on phone", bk_share:"📤 Share", bk_share_title:"Share backup",
  bk_making:"Creating backup…", bk_opening:"Opening backup…", bk_restoring:"Restoring…", bk_working:"Working…",
  bk_saved:"Backup saved ✓", bk_shared:"Backup ready to share ✓", bk_cancelled:"Backup not saved. Nothing was changed.", bk_fail:"Something went wrong: {e}",
  bk_enter_pw:"Enter the backup password", bk_open:"🔓 Open backup", bk_wrong_pw:"Wrong password. Try again.", bk_not_backup:"This file is not a Jadwal backup.",
  bk_contains:"This backup contains", bk_s_created:"Created {d}", bk_s_meds:"{n} medicines", bk_s_logs:"{n} log entries", bk_s_notes:"{n} notes", bk_s_voice:"{n} voice notes",
  bk_replace_warn:"⚠ This replaces all data on this phone. A safety copy of the current data is kept first, so you can undo it.",
  bk_replace:"♻ Replace data on this phone", bk_cancel:"✕ Cancel", bk_restored:"Restored ✓",
  bk_undo_q:"Undo the last restore?", bk_undo_hint:"This puts back the data that was on this phone before the restore on {d}.", bk_undo_yes:"↩ Undo restore"
});
Object.assign(STR.ar, {
  backup_btn:"💾 نسخة احتياطية",
  data_foot:"تُحفظ البيانات على هذا الهاتف فقط. استخدم «💾 نسخة احتياطية» للاحتفاظ بنسخة أو نقلها إلى هاتف جديد.",
  bk_title:"النسخ الاحتياطي والاستعادة", bk_none_yet:"💾 لا توجد نسخة احتياطية بعد.", bk_days_ago:"💾 آخر نسخة احتياطية قبل {n} يوماً.", bk_last:"آخر نسخة احتياطية: {d}",
  bk_explain:"تحتوي النسخة الاحتياطية على خطتك وسجلك وملاحظاتك والملاحظات الصوتية وإعداداتك في ملف واحد. فيها معلومات صحية، فاحفظها في مكان آمن.",
  bk_web:"النسخ الاحتياطي يعمل فقط في تطبيق أندرويد المثبّت.",
  bk_create:"💾 إنشاء نسخة احتياطية", bk_restore:"📂 الاستعادة من نسخة احتياطية", bk_undo:"↩ التراجع عن آخر استعادة ({d})",
  bk_pw_q:"حماية النسخة بكلمة مرور؟", bk_pw_hint:"مع كلمة المرور لا يستطيع أحد قراءة الملف بدونها. وبدونها يستطيع أي شخص يحصل على الملف قراءة خطتك وملاحظاتك.",
  bk_use_pw:"🔒 استخدام كلمة مرور", bk_no_pw:"📄 بدون كلمة مرور",
  bk_setpw:"اختر كلمة مرور", bk_pw_warn:"⚠ إذا نسيت كلمة المرور فلن يستطيع أحد فتح هذه النسخة، ولا أنت.",
  bk_pw1:"كلمة المرور", bk_pw2:"أعد كتابة كلمة المرور", bk_show:"إظهار كلمة المرور", bk_continue:"متابعة ←",
  bk_pw_short:"استخدم 6 أحرف على الأقل.", bk_pw_mismatch:"كلمتا المرور مختلفتان.",
  bk_dest_q:"أين تريد حفظ النسخة؟", bk_dest_pw:"الملف محمي بكلمة المرور.", bk_dest_nopw:"الملف غير محمي بكلمة مرور.",
  bk_save_phone:"📁 حفظ على الهاتف", bk_share:"📤 مشاركة", bk_share_title:"مشاركة النسخة الاحتياطية",
  bk_making:"جارٍ إنشاء النسخة…", bk_opening:"جارٍ فتح النسخة…", bk_restoring:"جارٍ الاستعادة…", bk_working:"جارٍ العمل…",
  bk_saved:"تم حفظ النسخة ✓", bk_shared:"النسخة جاهزة للمشاركة ✓", bk_cancelled:"لم تُحفظ النسخة. لم يتغير شيء.", bk_fail:"حدث خطأ: {e}",
  bk_enter_pw:"أدخل كلمة مرور النسخة", bk_open:"🔓 فتح النسخة", bk_wrong_pw:"كلمة المرور غير صحيحة. حاول مرة أخرى.", bk_not_backup:"هذا الملف ليس نسخة احتياطية لتطبيق جدول.",
  bk_contains:"تحتوي هذه النسخة على", bk_s_created:"أُنشئت في {d}", bk_s_meds:"{n} أدوية", bk_s_logs:"{n} سجلات", bk_s_notes:"{n} ملاحظات", bk_s_voice:"{n} ملاحظات صوتية",
  bk_replace_warn:"⚠ هذا يستبدل كل البيانات على هذا الهاتف. تُحفظ أولاً نسخة أمان من البيانات الحالية، لتتمكن من التراجع.",
  bk_replace:"♻ استبدال البيانات على هذا الهاتف", bk_cancel:"✕ إلغاء", bk_restored:"تمت الاستعادة ✓",
  bk_undo_q:"التراجع عن آخر استعادة؟", bk_undo_hint:"سيُعيد هذا البيانات التي كانت على الهاتف قبل الاستعادة في {d}.", bk_undo_yes:"↩ التراجع عن الاستعادة"
});


// Public version: wording for anyone's own plan.
Object.assign(STR.en, {
  app_title:"Jadwal",
  banner_html:"<b>Jadwal is a reminder tool, not medical advice.</b> Follow your doctor's or pharmacist's instructions, and check with them before changing any dose.",
  coverage:"{a} – {b}",
  tags_html:'Tags: <span class="tag rep">Entered</span> instruction you entered from your prescription · <span class="tag pref">Your time</span> timing you chose · <span class="tag conf">Confirmed</span> you marked it as confirmed by your clinician · <span class="tag unc">Unconfirmed</span> must be confirmed before relying on it.',
  tag_rep:"Entered", st_nodose:"No dose per plan", sh_nodose:"No dose", src_reported:"Entered by you",
  ed_intro:"Add your medicines, doses, dates and reminder times here. Mark a dose step as confirmed only after your doctor or pharmacist confirms it. Your log entries are kept. Dates are inclusive; leave the end date blank for an ongoing step.",
  empty_title:"No medicines yet", empty_hint:"Add each medicine with its dose, start date and reminder time. You can add dose changes over time as separate steps.", add_first:"＋ Add your first medicine",
  q_title:"❓ Questions for my doctor", q_empty:"Write down anything you want to ask at your next visit. The questions also appear in the report.",
  q_new:"New question", q_placeholder:"Type a question…", q_add:"＋ Add", q_remove:"Remove question: {q}",
  rp_disclaimer:"Doses below are the plan as entered by the patient. Items marked “Unconfirmed” have not been confirmed by a clinician. “Not logged” means no entry was made; it does not mean the dose was missed.",
  rp_meds:"Medicines and doses (as entered)", rp_src_reported:"Entered by the patient (not confirmed by a clinician)",
  rp_questions:"Questions from the patient", rp_footer:"Generated by Jadwal. Doses are the plan as entered by the patient, not a prescription."
});
Object.assign(STR.ar, {
  app_title:"جدول",
  banner_html:"<b>«جدول» أداة تذكير وليس نصيحة طبية.</b> اتبع تعليمات طبيبك أو الصيدلي، وراجعهما قبل تغيير أي جرعة.",
  coverage:"{a} – {b}",
  tags_html:'الوسوم: <span class="tag rep">مُدخَل</span> تعليمات أدخلتها من وصفتك · <span class="tag pref">وقتك</span> توقيت اخترته · <span class="tag conf">مؤكد</span> أكّده طبيبك · <span class="tag unc">غير مؤكد</span> يجب تأكيده قبل الاعتماد عليه.',
  tag_rep:"مُدخَل", st_nodose:"لا جرعة حسب الخطة", sh_nodose:"لا جرعة", src_reported:"أدخلتها أنت",
  ed_intro:"أضف أدويتك وجرعاتها وتواريخها وأوقات التنبيه من هنا. لا تجعل خطوة الجرعة «مؤكدة» إلا بعد تأكيد طبيبك أو الصيدلي. تبقى سجلاتك محفوظة. التواريخ شاملة؛ اترك تاريخ النهاية فارغاً للخطوة المستمرة.",
  empty_title:"لا توجد أدوية بعد", empty_hint:"أضف كل دواء مع جرعته وتاريخ بدئه ووقت التنبيه. يمكنك إضافة تغييرات الجرعة مع الوقت كخطوات منفصلة.", add_first:"＋ أضف دواءك الأول",
  q_title:"❓ أسئلة لطبيبي", q_empty:"اكتب ما تريد سؤاله في زيارتك القادمة. تظهر الأسئلة أيضاً في التقرير.",
  q_new:"سؤال جديد", q_placeholder:"اكتب سؤالاً…", q_add:"＋ إضافة", q_remove:"حذف السؤال: {q}",
  rp_disclaimer:"الجرعات أدناه هي الخطة كما أدخلها المريض. البنود الموسومة «غير مؤكد» لم يؤكدها طبيب. «غير مسجلة» تعني أنه لم يُسجّل شيء، ولا تعني أن الجرعة فاتت.",
  rp_meds:"الأدوية والجرعات (كما أُدخلت)", rp_src_reported:"أدخلها المريض (غير مؤكدة من طبيب)",
  rp_questions:"أسئلة المريض", rp_footer:"أُنشئ بواسطة تطبيق جدول. الجرعات هي الخطة كما أدخلها المريض، وليست وصفة طبية."
});

// Exact-alarm permission is granted by the person (Google Play policy).
Object.assign(STR.en, {
  allow_exact:"Allow exact alarms",
  rb_exact:"So each alert arrives at the exact minute, allow “Alarms & reminders” for Jadwal."
});
Object.assign(STR.ar, {
  allow_exact:"السماح بالمنبهات الدقيقة",
  rb_exact:"لكي يصل كل تنبيه في دقيقته المحددة، اسمح بـ«المنبهات والتذكيرات» لتطبيق جدول."
});

Object.assign(STR.ar, { sum_snooze_detail:"الجرعات: {d} (الضغطات: {p})" });

// Settings screen, alert levels, getting-started guide and the short medicine form.
Object.assign(STR.en, {
  edit_plan:"💊 My medicines", settings_btn:"⚙ Settings", settings_title:"Settings", ed_title:"My medicines",
  banner_short:"Reminder tool only, not medical advice.", banner_ok:"OK, understood",
  rb_notif:"Notifications are off, so alerts cannot appear.",
  rb_off_html:"<b>Reminders are off.</b>",
  rb_on2_html:"<b>Alerts on</b> ({lvl}). They come back every {n} min until you answer.",
  g_title:"Getting started", g_intro:"Three short steps and Jadwal is ready.",
  g1_title:"Add your first medicine", g1_btn:"＋ Add medicine", g1_hint:"Name, dose and time are enough. You can add more details later.",
  g2_title:"Allow alerts", g2_hint:"Android asks for a few permissions so alerts arrive on time.", g_web:"Available in the installed Android app.",
  g3_title:"Try a test alert", g3_hint:"See and hear what an alert looks like. You can change it in ⚙ Settings.",
  g_hide:"Hide this guide", g_show:"Show the getting-started guide",
  test_btn:"🔔 Try a test alert", test_sent:"Test alert sent", test_web:"Alerts work only in the Android app",
  test_title:"Test alert", test_name:"Test alert", test_dose:"✓", test_body:"This is how your medicine alerts will look. Press OK to close it.",
  set_lang:"Language", set_elder:"Elderly mode", set_elder_hint:"Larger text and buttons, one medicine per card.", off:"Off", on:"On",
  set_alerts:"Alerts", set_sound:"Sound", set_display:"How the alert appears",
  snd_alarm:"Alarm", snd_d_alarm:"Loud alarm sound. Rings even when the phone is on silent.",
  snd_normal:"Normal", snd_d_normal:"The phone's notification sound.",
  snd_vibrate:"Vibrate only", snd_d_vibrate:"No sound, the phone vibrates.",
  snd_silent:"Silent", snd_d_silent:"No sound and no vibration.",
  dsp_full:"Full screen", dsp_d_full:"Covers the screen until you press Taken, Snooze or Skip.",
  dsp_banner:"Pop-up banner", dsp_d_banner:"Appears at the top of the screen with the same buttons.",
  dsp_quiet:"Notification only", dsp_d_quiet:"Waits quietly in the notification panel.",
  min_n:"{n} min", no_repeat:"Don't repeat", ed_rep:"Repeat every", ed_stop:"Stop repeating after",
  set_permed:"You can give a medicine its own sound or display in 💊 My medicines → More options.",
  set_about:"About Jadwal",
  ed_intro_empty:"Add each medicine you take. Name, dose and time are enough to start.",
  ed_intro2:"Tap a medicine to open or close it. Changes are kept only when you press Save.",
  ed_n_steps:"{n} dose steps",
  ed_name:"Medicine name", ed_dose:"Dose", ed_time:"Reminder time", ed_start:"Start date", ed_end:"End date (optional)",
  hint_end:"Leave empty if there is no end date.",
  ph_name:"e.g. Vitamin D", ph_dose:"e.g. 1 tablet or 500 mg", ph_dose2:"e.g. 1 tablet, or No dose", ph_note:"e.g. Reduce after 2 weeks",
  ph_slot:"e.g. After breakfast", ph_gen:"e.g. Cholecalciferol, vitamin", ph_ins:"e.g. Take with food", ph_open:"e.g. Ask if it can be taken at night",
  ed_slot:"Time label", ed_ins:"Instructions", ed_more:"More options",
  ed_steps_hint:"Use steps when the dose changes over time, or for alternate days.",
  ed_to_steps:"＋ Dose changes or alternate days", ed_to_steps_hint:"For a dose that changes over time (for example, a taper) or alternates between days.",
  same_as_settings:"Same as Settings", ed_med_sound:"Alert sound", ed_med_display:"Alert display",
  ed_add_med:"＋ Add another medicine", ed_save:"Save",
  v_start1:"{m}: enter a start date.", v_dose1:"{m}: enter a dose.",
  n_ch_alarm:"Dose alerts – alarm sound", n_ch_normal:"Dose alerts", n_ch_vibrate:"Dose alerts – vibrate only", n_ch_silent:"Dose alerts – silent",
  n_ch_quiet:"quiet", n_ch_desc:"Medicine alerts that come back until you answer them"
});
Object.assign(STR.ar, {
  edit_plan:"💊 أدويتي", settings_btn:"⚙ الإعدادات", settings_title:"الإعدادات", ed_title:"أدويتي",
  banner_short:"أداة تذكير فقط، وليس نصيحة طبية.", banner_ok:"حسناً، فهمت",
  rb_notif:"الإشعارات متوقفة، لذلك لن تظهر التنبيهات.",
  rb_off_html:"<b>التنبيهات متوقفة.</b>",
  rb_on2_html:"<b>التنبيهات مفعّلة</b> ({lvl}). تعود كل {n} دقيقة حتى تجيب.",
  g_title:"البداية", g_intro:"ثلاث خطوات قصيرة ويصبح «جدول» جاهزاً.",
  g1_title:"أضف دواءك الأول", g1_btn:"＋ إضافة دواء", g1_hint:"يكفي الاسم والجرعة والوقت، ويمكنك إضافة التفاصيل لاحقاً.",
  g2_title:"اسمح بالتنبيهات", g2_hint:"يطلب أندرويد بعض الأذونات لتصل التنبيهات في وقتها.", g_web:"متاح في تطبيق أندرويد المثبّت.",
  g3_title:"جرّب تنبيهاً تجريبياً", g3_hint:"شاهد واسمع شكل التنبيه، ويمكنك تغييره من «⚙ الإعدادات».",
  g_hide:"إخفاء هذا الدليل", g_show:"إظهار دليل البداية",
  test_btn:"🔔 جرّب تنبيهاً تجريبياً", test_sent:"أُرسل التنبيه التجريبي", test_web:"التنبيهات تعمل في تطبيق أندرويد فقط",
  test_title:"تنبيه تجريبي", test_name:"تنبيه تجريبي", test_dose:"✓", test_body:"هكذا ستبدو تنبيهات أدويتك. اضغط «حسناً» لإغلاقه.",
  set_lang:"اللغة", set_elder:"وضع كبار السن", set_elder_hint:"نصوص وأزرار أكبر، ودواء واحد في كل بطاقة.", off:"متوقف", on:"مُفعّل",
  set_alerts:"التنبيهات", set_sound:"الصوت", set_display:"طريقة ظهور التنبيه",
  snd_alarm:"منبّه", snd_d_alarm:"صوت منبّه مرتفع، يرن حتى لو كان الهاتف صامتاً.",
  snd_normal:"عادي", snd_d_normal:"صوت إشعارات الهاتف.",
  snd_vibrate:"اهتزاز فقط", snd_d_vibrate:"بدون صوت، يهتز الهاتف.",
  snd_silent:"صامت", snd_d_silent:"بدون صوت وبدون اهتزاز.",
  dsp_full:"ملء الشاشة", dsp_d_full:"يغطي الشاشة حتى تضغط «أُخذت» أو «تأجيل» أو «تخطي».",
  dsp_banner:"شريط منبثق", dsp_d_banner:"يظهر أعلى الشاشة بالأزرار نفسها.",
  dsp_quiet:"إشعار فقط", dsp_d_quiet:"ينتظر بهدوء في لوحة الإشعارات.",
  min_n:"{n} دقيقة", no_repeat:"بدون تكرار", ed_rep:"التكرار كل", ed_stop:"إيقاف التكرار بعد",
  set_permed:"يمكنك تخصيص صوت أو طريقة ظهور لدواء معيّن من «💊 أدويتي» ← «خيارات إضافية».",
  set_about:"عن «جدول»",
  ed_intro_empty:"أضف كل دواء تتناوله. يكفي الاسم والجرعة والوقت للبدء.",
  ed_intro2:"اضغط على الدواء لفتحه أو إغلاقه. لا تُحفظ التغييرات إلا بالضغط على «حفظ».",
  ed_n_steps:"خطوات الجرعة: {n}",
  ed_name:"اسم الدواء", ed_dose:"الجرعة", ed_time:"وقت التنبيه", ed_start:"تاريخ البدء", ed_end:"تاريخ الانتهاء (اختياري)",
  hint_end:"اتركه فارغاً إذا لم يكن له تاريخ انتهاء.",
  ph_name:"مثال: فيتامين د", ph_dose:"مثال: قرص واحد أو 500 ملغ", ph_dose2:"مثال: قرص واحد، أو لا جرعة", ph_note:"مثال: تخفيض بعد أسبوعين",
  ph_slot:"مثال: بعد الإفطار", ph_gen:"مثال: كوليكالسيفيرول، فيتامين", ph_ins:"مثال: مع الطعام", ph_open:"مثال: هل يمكن أخذه ليلاً؟",
  ed_slot:"تسمية الوقت", ed_ins:"التعليمات", ed_more:"خيارات إضافية",
  ed_steps_hint:"استخدم الخطوات عندما تتغير الجرعة مع الوقت أو عند التناوب بين الأيام.",
  ed_to_steps:"＋ تغيّر الجرعة أو التناوب بين الأيام", ed_to_steps_hint:"لجرعة تتغير مع الوقت (مثل التخفيض التدريجي) أو تتناوب بين الأيام.",
  same_as_settings:"كما في الإعدادات", ed_med_sound:"صوت التنبيه", ed_med_display:"طريقة ظهور التنبيه",
  ed_add_med:"＋ إضافة دواء آخر", ed_save:"حفظ",
  v_start1:"{m}: أدخل تاريخ البدء.", v_dose1:"{m}: أدخل الجرعة.",
  n_ch_alarm:"تنبيهات الجرعات – صوت منبّه", n_ch_normal:"تنبيهات الجرعات", n_ch_vibrate:"تنبيهات الجرعات – اهتزاز فقط", n_ch_silent:"تنبيهات الجرعات – صامت",
  n_ch_quiet:"هادئ", n_ch_desc:"تنبيهات الأدوية التي تعود حتى تجيب عليها"
});

// Theme
Object.assign(STR.en, { set_theme:"Theme", th_auto:"Automatic", th_light:"☀ Light", th_dark:"☾ Dark" });
Object.assign(STR.ar, { set_theme:"المظهر", th_auto:"تلقائي", th_light:"☀ فاتح", th_dark:"☾ داكن" });

// Weekly and cycle schedules
Object.assign(STR.en, {
  pat_weekdays:"Days of the week", pat_cycle:"Cycle (days on, days off)",
  ed_how:"How often", ed_days:"Take it on", ed_on:"Days on", ed_off:"Days off",
  hint_days:"Tick one day for a weekly dose, or several (for example, Sunday to Thursday).",
  hint_cycle:"Counted from the start date, which is the first \"on\" day. Example: 1 on, 2 off.",
  sch_weekly:"Weekly on {d}", sch_cycle:"{on} on, {off} off",
  v_days:"{m}: tick at least one day.", v_cycle:"{m}: days on must be 1 to 60 and days off 0 to 60."
});
Object.assign(STR.ar, {
  pat_weekdays:"أيام محددة من الأسبوع", pat_cycle:"دورة (أيام أخذ، أيام توقف)",
  ed_how:"التكرار", ed_days:"يُؤخذ يوم", ed_on:"أيام الأخذ", ed_off:"أيام التوقف",
  hint_days:"اختر يوماً واحداً لجرعة أسبوعية، أو عدة أيام (مثلاً من الأحد إلى الخميس).",
  hint_cycle:"تُحسب من تاريخ البدء، وهو أول يوم أخذ. مثال: يوم أخذ ويومان توقف.",
  sch_weekly:"أسبوعياً يوم {d}", sch_cycle:"{on} أخذ، {off} توقف",
  v_days:"{m}: اختر يوماً واحداً على الأقل.", v_cycle:"{m}: أيام الأخذ من 1 إلى 60، وأيام التوقف من 0 إلى 60."
});

// Redesign: tabs, Today screen, Medicines tab, Notes summary
Object.assign(STR.en, {
  tab_today:"Today", tab_meds:"Medicines", tab_notes:"Notes", aria_tabs:"Main sections",
  aria_prev_day:"Previous day", aria_next_day:"Next day",
  yesterday:"Yesterday", tomorrow:"Tomorrow", back_today:"tap for today",
  in_min:"in {n} min", in_h:"in {h} h {m} min", now_due:"now", late_min:"{n} min late", late_h:"{h} h {m} min late", show_more:"Show more ({n})",
  prog:"{n} of {total} taken", prog_skipped:"· {n} skipped", next_at:"Next at {t}", all_done:"All done for today",
  next_dose:"Next dose", take:"Take", more:"More", less:"Less",
  per_morning:"Morning", per_afternoon:"Afternoon", per_evening:"Evening", per_night:"Night", done_title:"Done",
  taken_at:"taken {t}", taken_toast:"{name} marked as taken", undo:"Undo",
  el_next_at:"Next · {t}", el_later:"Later today",
  meds_title:"Medicines", meds_add:"+ Add", meds_hint:"Tap a medicine to change its dose, time or schedule.", every_day:"Every day",
  mn_title:"Notes", filter_btn:"Filter",
  sum_of:"{n} of {total} taken", sum_line:"Taken {tk} · Skipped {sk} · Not logged {op}"
});
Object.assign(STR.ar, {
  tab_today:"اليوم", tab_meds:"الأدوية", tab_notes:"الملاحظات", aria_tabs:"الأقسام الرئيسية",
  aria_prev_day:"اليوم السابق", aria_next_day:"اليوم التالي",
  yesterday:"أمس", tomorrow:"غداً", back_today:"اضغط للعودة إلى اليوم",
  in_min:"بعد {n} دقيقة", in_h:"بعد {h} س {m} د", now_due:"الآن", late_min:"متأخر {n} دقيقة", late_h:"متأخر {h} س {m} د", show_more:"عرض المزيد ({n})",
  prog:"أُخذ {n} من {total}", prog_skipped:"· تُخطي {n}", next_at:"التالي {t}", all_done:"اكتملت جرعات اليوم",
  next_dose:"الجرعة التالية", take:"أخذته", more:"المزيد", less:"أقل",
  per_morning:"الصباح", per_afternoon:"الظهر", per_evening:"المساء", per_night:"الليل", done_title:"تم",
  taken_at:"أُخذ {t}", taken_toast:"سُجّل أخذ {name}", undo:"تراجع",
  el_next_at:"التالي · {t}", el_later:"لاحقاً اليوم",
  meds_title:"الأدوية", meds_add:"+ إضافة", meds_hint:"اضغط على الدواء لتغيير جرعته أو وقته أو جدوله.", every_day:"يومياً",
  mn_title:"الملاحظات", filter_btn:"تصفية",
  sum_of:"أُخذ {n} من {total}", sum_line:"أُخذ {tk} · تُخطي {sk} · غير مسجّل {op}"
});
// 1.0.9: one medicine per screen, day times, settings list, update safety
Object.assign(STR.en, {
  set_permed:"You can give a medicine its own sound or display: Medicines → tap the medicine → More options.", back_plain:"Back", ed_newmed_title:"New medicine", ed_edit_title:"Edit medicine", ed_more_sub:"instructions, alert, note",
  ed_to_daytimes:"Different time on some days", ed_daytimes:"Time for each day", ed_sametime:"Same time every day",
  ed_mednote:"Note", ph_mednote:"Anything to remember about this medicine",
  seg_daily:"Every day", seg_weekdays:"Some days", seg_cycle:"Cycle",
  duplicate:"Duplicate", remove:"Remove", copy_suffix:"(copy)", dup_toast:"Copy made. Change it and press Save.",
  removed_toast:"Medicine removed", aria_medmenu:"More actions for {name}", rem_off_short:"No alert",
  discard_q:"Leave without saving your changes?", discard:"Discard", keep_editing:"Keep editing",
  tag_note:"Note", mig_generic:"Generic name: {g}", mig_confirmed:"(confirmed by doctor)",
  bk_last_short:"Last: {d}", close:"Close", ok_btn:"OK",
  rp_problem:"Report a problem with this update",
  rp_problem_q:"Is something not working since version {v}? The app will remember this version so a fix can replace it.",
  rp_problem_yes:"Yes, report it",
  rp_problem_next:"Noted. A fix will come as a newer version (Android cannot go back to an older one by itself). Version {v} will not be offered again. You can also send the details to the developer on GitHub.",
  rp_problem_send:"Send details", rp_problem_done:"You reported a problem with version {v}. The fix will arrive as a newer version.",
  rp_fixed:"A fix for the problem in {old} is now installed (version {v}). Thank you for reporting it."
});
Object.assign(STR.ar, {
  set_permed:"يمكنك تخصيص صوت أو طريقة ظهور لدواء معيّن: الأدوية ← اضغط على الدواء ← خيارات إضافية.", back_plain:"رجوع", ed_newmed_title:"دواء جديد", ed_edit_title:"تعديل الدواء", ed_more_sub:"التعليمات، التنبيه، ملاحظة",
  ed_to_daytimes:"وقت مختلف في بعض الأيام", ed_daytimes:"الوقت لكل يوم", ed_sametime:"نفس الوقت كل يوم",
  ed_mednote:"ملاحظة", ph_mednote:"أي شيء تريد تذكّره عن هذا الدواء",
  seg_daily:"كل يوم", seg_weekdays:"أيام محددة", seg_cycle:"دورة",
  duplicate:"نسخ", remove:"حذف", copy_suffix:"(نسخة)", dup_toast:"تم إنشاء نسخة. عدّلها ثم اضغط حفظ.",
  removed_toast:"تم حذف الدواء", aria_medmenu:"إجراءات أخرى لـ {name}", rem_off_short:"بدون تنبيه",
  discard_q:"الخروج دون حفظ التغييرات؟", discard:"تجاهل التغييرات", keep_editing:"متابعة التعديل",
  tag_note:"ملاحظة", mig_generic:"الاسم العلمي: {g}", mig_confirmed:"(أكّده الطبيب)",
  bk_last_short:"آخر نسخة: {d}", close:"إغلاق", ok_btn:"حسناً",
  rp_problem:"الإبلاغ عن مشكلة في هذا التحديث",
  rp_problem_q:"هل توقف شيء عن العمل منذ الإصدار {v}؟ سيتذكر التطبيق هذا الإصدار ليحل محله إصدار مُصلَح.",
  rp_problem_yes:"نعم، أبلغ عنها",
  rp_problem_next:"تم التسجيل. سيصل الإصلاح كإصدار أحدث (لا يستطيع أندرويد العودة لإصدار أقدم تلقائياً). لن يُعرض الإصدار {v} مرة أخرى. يمكنك أيضاً إرسال التفاصيل للمطوّر عبر GitHub.",
  rp_problem_send:"إرسال التفاصيل", rp_problem_done:"أبلغت عن مشكلة في الإصدار {v}. سيصل الإصلاح كإصدار أحدث.",
  rp_fixed:"تم تثبيت إصلاح مشكلة الإصدار {old} (الإصدار الحالي {v}). شكراً لإبلاغك."
});
// 1.0.10: appearance, compact list
Object.assign(STR.en, {
  set_look:"Appearance", set_colors:"Colors", set_font:"Font style", set_size:"Text size",
  look_reset:"Reset appearance", look_reset_q:"Go back to the original colors, font and text size?",
  pal_default:"Original", pal_calm:"Calm blue", pal_sand:"Sand", pal_olive:"Olive", pal_lavender:"Lavender", pal_gray:"Gray", pal_changed:"changed",
  col_sets:"Color sets", col_single:"Change one color", col_for_light:"These colors are for the light look.", col_for_dark:"These colors are for the dark look.",
  colk_main:"Main color", colk_main_d:"Buttons, tabs, links", colk_taken:"Taken color", colk_taken_d:"Taken doses and green day dots",
  colk_bg:"Background", colk_bg_d:"Behind everything", colk_text:"Text", colk_text_d:"Words and numbers",
  col_custom:"Pick any color", col_use_set:"Use the color set's color", col_lowcontrast:"Hard to read: the text and background are too close. Choose a lighter or darker color.",
  font_default:"Original", font_rounded:"Rounded", font_classic:"Classic", font_simple:"Simple",
  el_others:"Other medicines today", el_list:"Today's medicines"
});
Object.assign(STR.ar, {
  set_look:"المظهر", set_colors:"الألوان", set_font:"نوع الخط", set_size:"حجم الخط",
  look_reset:"إعادة المظهر الأصلي", look_reset_q:"العودة إلى الألوان والخط وحجم النص الأصلية؟",
  pal_default:"الأصلي", pal_calm:"أزرق هادئ", pal_sand:"رملي", pal_olive:"زيتوني", pal_lavender:"خزامى", pal_gray:"رمادي", pal_changed:"معدّل",
  col_sets:"مجموعات الألوان", col_single:"تغيير لون واحد", col_for_light:"هذه الألوان للمظهر الفاتح.", col_for_dark:"هذه الألوان للمظهر الداكن.",
  colk_main:"اللون الرئيسي", colk_main_d:"الأزرار والتبويبات والروابط", colk_taken:"لون الجرعات المأخوذة", colk_taken_d:"الجرعات المأخوذة ونقاط الأيام الخضراء",
  colk_bg:"الخلفية", colk_bg_d:"خلف كل شيء", colk_text:"النص", colk_text_d:"الكلمات والأرقام",
  col_custom:"اختر أي لون", col_use_set:"استخدام لون المجموعة", col_lowcontrast:"صعب القراءة: لون النص قريب جداً من الخلفية. اختر لوناً أفتح أو أغمق.",
  font_default:"الأصلي", font_rounded:"دائري", font_classic:"كلاسيكي", font_simple:"بسيط",
  el_others:"أدوية اليوم الأخرى", el_list:"أدوية اليوم"
});
// 1.0.11: in-place next dose, compact rows
Object.assign(STR.en, { take:"Taken", el_took:"Taken", st_skipped:"Skipped", st_missed:"Missed", st_snoozed:"Snoozed", due_at:"due {t}" });
Object.assign(STR.ar, { take:"تم الأخذ", el_took:"تم الأخذ", st_skipped:"تم التخطي", st_missed:"فائتة", st_snoozed:"مؤجلة", due_at:"موعدها {t}" });
// 1.0.13: card animation setting
Object.assign(STR.en, { set_anim:"Card animation", anim_slow:"Slow", anim_normal:"Normal", anim_off:"Off",
  anim_d_slow:"About 2 seconds, easy to follow", anim_d_normal:"About 1 second", anim_d_off:"Cards change instantly" });
Object.assign(STR.ar, { set_anim:"حركة البطاقات", anim_slow:"بطيئة", anim_normal:"عادية", anim_off:"إيقاف",
  anim_d_slow:"حوالي ثانيتين، سهلة المتابعة", anim_d_normal:"حوالي ثانية", anim_d_off:"تتغير البطاقات فوراً", n_taken:"تم الأخذ" });
