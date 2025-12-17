/**
 * 播放列表类
 * 实现音乐播放列表功能，包括显示、选择歌曲等
 */
class Playlist {
  /**
   * 构造函数 - 初始化播放列表
   */
  constructor() {
    // 初始化DOM元素和事件监听器
    this.initElements();
    this.initEventListeners();
  }

  /**
   * 初始化DOM元素
   * 获取播放列表相关元素并创建播放列表界面
   */
  initElements() {
    // 获取列表按钮
    this.listBtn = document.getElementById('list');
    
    // 创建播放列表界面
    this.createPlaylist();
  }

  /**
   * 初始化事件监听器
   * 为播放列表相关元素绑定事件处理函数
   */
  initEventListeners() {
    // 列表按钮点击事件 - 切换播放列表显示/隐藏
    this.listBtn.addEventListener('click', () => this.togglePlaylist());
  }

  /**
   * 创建播放列表界面
   * 动态创建播放列表的HTML结构并添加到页面中
   */
  createPlaylist() {
    // 创建播放列表容器
    this.playlistContainer = document.createElement('div');
    this.playlistContainer.className = 'playlist-container';
    this.playlistContainer.innerHTML = `
      <div class="playlist-header">
        <span>播放列表</span>
        <span class="close-btn">&times;</span>
      </div>
      <ul class="playlist"></ul>
    `;
    document.body.appendChild(this.playlistContainer);
    
    // 添加关闭按钮事件监听器
    this.playlistContainer.querySelector('.close-btn').addEventListener('click', () => {
      this.hidePlaylist();
    });
    
    // 点击遮罩层关闭播放列表
    this.playlistContainer.addEventListener('click', (e) => {
      if (e.target === this.playlistContainer) {
        this.hidePlaylist();
      }
    });
    
    // 渲染播放列表内容
    this.renderPlaylist();
  }

  /**
   * 渲染播放列表内容
   * 根据音乐列表数据生成播放列表项
   */
  renderPlaylist() {
    const playlist = this.playlistContainer.querySelector('.playlist');
    playlist.innerHTML = '';
    
    // 获取音乐列表数据
    const tracks = window.musicPlayer.tracks;
    
    // 为每首歌曲创建列表项
    tracks.forEach((track, index) => {
      const li = document.createElement('li');
      li.className = 'playlist-item';
      li.innerHTML = `
        <span class="track-index">${index + 1}.</span>
        <span class="track-title">${track.title}</span>
        <span class="track-artist">${track.artist}</span>
      `;
      
      // 为列表项添加点击事件 - 选择并播放该歌曲
      li.addEventListener('click', () => {
        window.musicPlayer.currentTrackIndex = index;
        window.musicPlayer.loadTrack(index);
        if (window.musicPlayer.isPlaying) {
          window.musicPlayer.play();
        }
        this.hidePlaylist();
      });
      
      playlist.appendChild(li);
    });
  }

  /**
   * 切换播放列表显示状态
   * 如果播放列表已显示则隐藏，否则显示
   */
  togglePlaylist() {
    if (this.playlistContainer.style.display === 'block') {
      this.hidePlaylist();
    } else {
      this.showPlaylist();
    }
  }

  /**
   * 显示播放列表
   */
  showPlaylist() {
    this.playlistContainer.style.display = 'block';
  }

  /**
   * 隐藏播放列表
   */
  hidePlaylist() {
    this.playlistContainer.style.display = 'none';
  }
}

/**
 * 页面加载完成后初始化播放列表
 * 确保在音乐播放器初始化之后再初始化播放列表
 */
document.addEventListener('DOMContentLoaded', () => {
  // 确保音乐播放器已初始化
  if (window.musicPlayer) {
    window.playlist = new Playlist();
  } else {
    // 如果音乐播放器还未初始化，等待一段时间再初始化
    setTimeout(() => {
      window.playlist = new Playlist();
    }, 100);
  }
});