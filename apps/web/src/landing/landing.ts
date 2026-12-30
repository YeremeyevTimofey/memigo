/**
 * The only script on the landing page. It does two things.
 *
 * 1. Folder access exists in Chromium browsers on a computer
 * (File System Access API). Elsewhere, "Start with my folder" is disabled and points at the note that says why;
 * the demo always works.
 */
const folder = document.getElementById('cta-folder');
if (folder && typeof (window as { showDirectoryPicker?: unknown }).showDirectoryPicker !== 'function') {
  folder.setAttribute('aria-disabled', 'true');
  folder.removeAttribute('href');
  folder.setAttribute('role', 'link');
  folder.setAttribute('aria-describedby', 'cta-note');
  folder.classList.remove('plausible-event-name=Hero+Folder');
}

/**
 * 2. A block below the first screens waits until the reader gets to it, and plays its scene once (landing.css, Motion).
 * The page is shown first and only then is there work to do: the observer answers after the first paint and says itself
 * which blocks are not in view yet, so nothing has to be measured. A whole block is watched and only a part of it is
 * hidden, because a browser counts a block cut to nothing as one that is never seen.
 */
if (matchMedia('(prefers-reduced-motion: no-preference)').matches && 'IntersectionObserver' in window) {
  const scenes = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio, isIntersecting } of entries) {
        const { classList } = target;
        if (!classList.contains('wait')) {
          if (isIntersecting) scenes.unobserve(target);
          else classList.add('wait');
        } else if (intersectionRatio >= 0.4) {
          scenes.unobserve(target);
          // Once it has played, the block is plain again, so a turned phone or a resized window cannot start it a second time.
          target.addEventListener('animationend', () => classList.remove('play'), { once: true });
          classList.replace('wait', 'play');
        }
      }
    },
    { threshold: [0, 0.4] },
  );
  requestAnimationFrame(() => setTimeout(() => document.querySelectorAll('.how li, .tree').forEach((block) => scenes.observe(block))));
}
