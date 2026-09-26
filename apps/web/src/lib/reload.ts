// Its own module so screen tests can stub it: jsdom does not navigate.
export function reloadPage(): void {
  window.location.reload();
}
