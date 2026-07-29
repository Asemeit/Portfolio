import { CONTACT_EMAIL, FORMSPREE_CONTACT, FORMSPREE_REVIEW } from "./config.js"

const PENDING_KEY = "asemeit-pending-reviews"

const stars = (n) => "★".repeat(Number(n)) + "☆".repeat(5 - Number(n))

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function getPending() {
  try {
    return JSON.parse(localStorage.getItem(PENDING_KEY) || "[]")
  } catch {
    return []
  }
}

function savePending(list) {
  localStorage.setItem(PENDING_KEY, JSON.stringify(list))
}

function reviewCard(r, pending = false) {
  return `
    <article class="review-card${pending ? " is-pending" : ""}">
      <div class="review-top">
        <div>
          <h3>${escapeHtml(r.name)}</h3>
          <p class="role">${escapeHtml(r.role || "")}</p>
        </div>
        <div class="stars" aria-label="${r.rating} out of 5 stars">${stars(r.rating)}</div>
      </div>
      <p>${escapeHtml(r.message)}</p>
      ${pending ? '<span class="badge">Pending approval</span>' : ""}
    </article>
  `
}

async function loadReviews() {
  const list = document.getElementById("review-list")
  if (!list) return

  let approved = []
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}reviews.json`)
    if (res.ok) approved = await res.json()
  } catch {
    approved = []
  }

  const pending = getPending()
  const html = [
    ...pending.map((r) => reviewCard(r, true)),
    ...approved.filter((r) => r.approved !== false).map((r) => reviewCard(r, false)),
  ].join("")

  list.innerHTML =
    html ||
    `<p class="section-lead" style="margin:0">No reviews yet — be the first to leave one.</p>`
}

async function postFormspree(url, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error("Formspree request failed")
  return res.json()
}

function mailtoFallback({ subject, body }) {
  const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  window.location.href = href
}

function setupReviewForm() {
  const form = document.getElementById("review-form")
  const status = document.getElementById("review-status")
  if (!form) return

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    status.textContent = ""
    status.className = "form-status"

    const data = new FormData(form)
    const review = {
      id: `local-${Date.now()}`,
      name: String(data.get("name") || "").trim(),
      role: String(data.get("role") || "").trim(),
      rating: Number(data.get("rating") || 5),
      message: String(data.get("message") || "").trim(),
      date: new Date().toISOString().slice(0, 10),
      approved: false,
    }

    if (!review.name || !review.role || !review.message) {
      status.textContent = "Please fill in all fields."
      status.classList.add("err")
      return
    }

    try {
      if (FORMSPREE_REVIEW) {
        await postFormspree(FORMSPREE_REVIEW, {
          ...review,
          _subject: `Portfolio review from ${review.name}`,
        })
      } else {
        mailtoFallback({
          subject: `Portfolio review from ${review.name}`,
          body: `Name: ${review.name}\nRole: ${review.role}\nRating: ${review.rating}/5\n\n${review.message}`,
        })
      }

      const pending = getPending()
      pending.unshift(review)
      savePending(pending.slice(0, 20))
      form.reset()
      await loadReviews()
      status.textContent = FORMSPREE_REVIEW
        ? "Thanks — review submitted and marked pending until I approve it."
        : "Thanks — your review is pending locally. Finish sending the email if your client opened."
      status.classList.add("ok")
    } catch (err) {
      console.error(err)
      status.textContent = "Could not submit. Try again or email me directly."
      status.classList.add("err")
    }
  })
}

function setupContactForm() {
  const form = document.getElementById("contact-form")
  const status = document.getElementById("contact-status")
  if (!form) return

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    status.textContent = ""
    status.className = "form-status"

    const data = new FormData(form)
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      subject: String(data.get("subject") || "").trim(),
      message: String(data.get("message") || "").trim(),
    }

    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      status.textContent = "Please fill in all fields."
      status.classList.add("err")
      return
    }

    try {
      if (FORMSPREE_CONTACT) {
        await postFormspree(FORMSPREE_CONTACT, {
          ...payload,
          _replyto: payload.email,
          _subject: payload.subject,
        })
        form.reset()
        status.textContent = "Message sent — I’ll reply soon."
        status.classList.add("ok")
      } else {
        mailtoFallback({
          subject: payload.subject,
          body: `From: ${payload.name} <${payload.email}>\n\n${payload.message}`,
        })
        status.textContent = "Opening your email client…"
        status.classList.add("ok")
      }
    } catch (err) {
      console.error(err)
      status.textContent = "Could not send. Email pasemeit@gmail.com instead."
      status.classList.add("err")
    }
  })
}

function setupNav() {
  const nav = document.getElementById("site-nav")
  const toggle = document.querySelector(".nav-toggle")
  const drawer = document.getElementById("mobile-drawer")

  const onScroll = () => {
    nav?.classList.toggle("is-scrolled", window.scrollY > 12)
  }
  onScroll()
  window.addEventListener("scroll", onScroll, { passive: true })

  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true"
    toggle.setAttribute("aria-expanded", String(!open))
    toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu")
    drawer?.classList.toggle("is-open", !open)
    if (drawer) drawer.hidden = open
  })

  drawer?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      toggle?.setAttribute("aria-expanded", "false")
      drawer.classList.remove("is-open")
      drawer.hidden = true
    })
  })
}

function setupReveal() {
  const els = document.querySelectorAll(".reveal")
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"))
    return
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible")
          io.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12 }
  )
  els.forEach((el) => io.observe(el))
}

document.getElementById("year").textContent = String(new Date().getFullYear())
setupNav()
setupReveal()
setupReviewForm()
setupContactForm()
loadReviews()
