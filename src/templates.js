/* =============================================================================
   templates.js — הגדרות כל התבניות
   =============================================================================
   "דואר" = כולל בלוק כתובת (נשלח פיזית). "מייל" = ללא כתובת.

   סוגי שדות:
   'block'     = בלוק כתובת רב-שורתי (שם/רחוב/עיר).
   'composite' = שורה מחלקים בגדלים שונים (תואר-לפני / שם / תואר-אחרי).
   'simple'    = שורה אחת ממורכזת.

   הערה: כל המיקומים/גדלים/צבעים/פונטים ניתנים לכוונון חי בעורך (מחוונים),
   וכפתור "העתק ערכי מיקום" נותן את הערכים לשמירה כאן.
============================================================================= */

const TEMPLATES = [

  /* ===== אירוסי בן — דואר (עם כתובת) ===== */
  {
    id: "irusin-ben-doar",
    title: "אירוסי בן — דואר",
    image: "doar-irusin-ben.jpg",
    width: 3508, height: 4961,
    fields: [
      {
        key: "address", label: "כתובת הנמען (למעטפת חלון)", type: "block",
        yRatio: 0.222, xRatio: 0.74, align: "right",
        color: "#1f3a5f", weight: 500, sizeRatio: 0.0142, lineHeight: 1.4,
        lines: [
          { key: "l1", label: "שורה 1 (שם)",  value: "הר״ר ישראל משה לפקוביץ הי״ו" },
          { key: "l2", label: "שורה 2 (רחוב)", value: "רחוב הרבי מנדבורנה 12/6" },
          { key: "l3", label: "שורה 3 (עיר)",  value: "ביתר עילית" }
        ]
      },
      {
        key: "name", label: "שורת השם", type: "composite",
        yRatio: 0.490, xRatio: 0.5, color: "#1f3a5f", weight: 900, gapRatio: 0.006,
        parts: [
          { key: "pre",  label: "תואר לפני (קטן)", value: "הר״ר",             sizeRatio: 0.0150 },
          { key: "main", label: "שם (גדול)",       value: "ישראל משה לפקוביץ", sizeRatio: 0.0330 },
          { key: "post", label: "תואר אחרי (קטן)", value: "הי״ו",             sizeRatio: 0.0130 }
        ]
      },
      {
        key: "desc", label: "שורת תיאור", type: "simple",
        yRatio: 0.518, xRatio: 0.5, color: "#1f3a5f", weight: 500, sizeRatio: 0.0205,
        value: "ידיד ובוגר הישיבה, מחזור ל', לרגל שמחת לבו בשעטו\"מ"
      },
      {
        key: "event", label: "שורת אירוע (בסרט)", type: "composite",
        yRatio: 0.567, xRatio: 0.5, color: "#1f3a5f", weight: 700, gapRatio: 0.005, arc: 40,
        parts: [
          { key: "main", label: "אירוע (גדול)",    value: "אירוסי בנו", sizeRatio: 0.0190 },
          { key: "post", label: "תואר אחרי (קטן)", value: "",           sizeRatio: 0.0130 }
        ]
      }
    ]
  },

  /* ===== אירוסי בן — מייל (ללא כתובת) ===== */
  {
    id: "irusin-ben-mail",
    title: "אירוסי בן — מייל",
    image: "mail-irusin-ben.jpg",
    width: 3508, height: 4961,
    fields: [
      {
        key: "name", label: "שורת השם", type: "composite",
        yRatio: 0.450, xRatio: 0.5, color: "#1f3a5f", weight: 900, gapRatio: 0.006,
        parts: [
          { key: "pre",  label: "תואר לפני (קטן)", value: "הר״ר",             sizeRatio: 0.0150 },
          { key: "main", label: "שם (גדול)",       value: "ישראל משה לפקוביץ", sizeRatio: 0.0330 },
          { key: "post", label: "תואר אחרי (קטן)", value: "הי״ו",             sizeRatio: 0.0130 }
        ]
      },
      {
        key: "desc", label: "שורת תיאור", type: "simple",
        yRatio: 0.483, xRatio: 0.5, color: "#1f3a5f", weight: 500, sizeRatio: 0.0205,
        value: "ידיד ובוגר הישיבה, מחזור ל', לרגל שמחת לבו בשעטו\"מ"
      },
      {
        key: "event", label: "שורת אירוע (בסרט)", type: "composite",
        yRatio: 0.567, xRatio: 0.5, color: "#1f3a5f", weight: 700, gapRatio: 0.005, arc: 40,
        parts: [
          { key: "main", label: "אירוע (גדול)",    value: "אירוסי בנו", sizeRatio: 0.0190 },
          { key: "post", label: "תואר אחרי (קטן)", value: "",           sizeRatio: 0.0130 }
        ]
      }
    ]
  }

];
