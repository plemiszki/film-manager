// Add or remove a class on every element matching a selector (what jQuery's
// $(selector).addClass / .removeClass did).
export const addClass = (selector, className) =>
  document
    .querySelectorAll(selector)
    .forEach((element) => element.classList.add(className));

export const removeClass = (selector, className) =>
  document
    .querySelectorAll(selector)
    .forEach((element) => element.classList.remove(className));
