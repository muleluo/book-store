/**
 * 根据文字选择对应的图片
 */
const getImageByText = (text: string): string => {
  const imageMap: { [key: string]: string } = {
    '欢迎回来': '/images/sd1.jpg',
    '请先登录': '/images/sd2.jpg',
    '再见': '/images/sd3.jpg',
    '返回首页': '/images/sd4.jpg'
  };
  return imageMap[text] || '/images/sd1.jpg';
};

/**
 * 显示过渡动画并导航到目标路径
 * @param navigate - React Router 的 navigate 函数
 * @param path - 目标路径
 * @param text - 过渡页面显示的文字，默认"欢迎回来"
 */
export const navigateWithTransition = (
  navigate: any,
  path: string,
  text: string = '欢迎回来'
) => {
  const imageSrc = getImageByText(text);

  // 创建过渡覆盖层
  const overlay = document.createElement('div');
  overlay.className = 'login-transition-overlay';
  overlay.innerHTML = `
    <div class="transition-content">
      <img src="${imageSrc}" alt="logo" class="logo-image" />
      <div class="welcome-text">${text}</div>
    </div>
  `;
  document.body.appendChild(overlay);

  // 淡入完成后立即导航
  setTimeout(() => {
    navigate(path);

    // 导航后继续显示覆盖层1.5秒
    setTimeout(() => {
      overlay.classList.add('fade-out');

      // 淡出完成后移除
      setTimeout(() => {
        overlay.remove();
      }, 600);
    }, 1500);
  }, 600);
};

/**
 * 使用 View Transition API 实现页面切换动画
 * @param navigate - React Router 的 navigate 函数
 * @param path - 目标路径
 * @param direction - 动画方向: 'down' (向下) 或 'up' (向上)
 */
export const navigateWithViewTransition = (
  navigate: any,
  path: string,
  direction: 'down' | 'up' = 'down'
) => {
  // 检查浏览器是否支持 View Transition API
  if (!(document as any).startViewTransition) {
    // 不支持则直接导航
    navigate(path);
    return;
  }

  // 设置过渡方向
  document.documentElement.dataset.transition = direction;

  // 使用 View Transition API
  (document as any).startViewTransition(() => {
    navigate(path);
  });
};
