'use strict';
if (location.pathname.startsWith('/kentaro-ballpark/')) {
  const link = document.createElement('a');
  link.href = '/kentaro-ballpark/';
  link.textContent = '賢太郎のタイピング甲子園へ';
  document.querySelector('.error-links')?.prepend(link);
}
