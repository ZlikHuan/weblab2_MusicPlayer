/**
 * 音乐播放器类
 * 实现完整的音乐播放功能，包括播放控制、进度条、播放模式等
 */
class MusicPlayer {
  /**
   * 构造函数 - 初始化播放器
   */
  constructor() {
    // 创建音频对象
    this.audio = new Audio();

    // 当前播放歌曲索引
    this.currentTrackIndex = 0;

    // 播放状态标志
    this.isPlaying = false;

    // 音量控制（0-1）
    this.volume = 0.7;

    // 播放速度控制
    this.playbackRate = 1.0;

    // 播放模式：1-循环播放(顺序)，2-单曲循环，3-随机播放
    this.playMode = 1;

    // 播放速度选项数组
    this.playbackRates = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
    this.currentRateIndex = 2; // 默认1.0倍速

    // 音乐列表配置
    this.tracks = [
      {
        title: "刘欢",                 // 歌曲标题
        artist: "25216950208",              // 艺术家
        src: "./mp3/music0.mp3",      // 音频文件路径
        cover: "./img/record0.jpg",   // 封面图片路径
        background: "./img/bg0.png",  // 背景图片路径
        mv: "./mp4/video0.mp4"        // MV视频路径
      },
      {
        title: "青花瓷",
        artist: "周杰伦",
        src: "./mp3/music1.mp3",
        cover: "./img/record1.jpg",
        background: "./img/bg1.png",
        mv: "./mp4/video1.mp4"
      },
      {
        title: "稻香",
        artist: "周杰伦",
        src: "./mp3/music2.mp3",
        cover: "./img/record2.jpg",
        background: "./img/bg2.png",
        mv: "./mp4/video2.mp4"
      },
      {
        title: "晴天",
        artist: "周杰伦",
        src: "./mp3/music3.mp3",
        cover: "./img/record3.jpg",
        background: "./img/bg3.png",
        mv: "./mp4/video3.mp4"
      }
    ];

    // 初始化DOM元素和事件监听器
    this.initElements();
    this.initEventListeners();

    // 加载第一首歌曲
    this.loadTrack(this.currentTrackIndex);

    // 初始化音量和播放速度
    this.audio.volume = this.volume;
    this.audio.playbackRate = this.playbackRate;

    // 初始化播放模式图标
    this.updatePlayModeIcon();
  }

  /**
   * 初始化DOM元素引用
   * 获取所有需要操作的HTML元素
   */
  initElements() {
    // 播放控制按钮
    this.playPauseBtn = document.getElementById('playPause');
    this.beforeMusicBtn = document.getElementById('before-music');  // 上一首按钮
    // 调试信息：检查按钮元素是否存在
    if (!this.beforeMusicBtn) {
      console.error('上一首按钮元素未找到');
    } else {
      console.log('上一首按钮元素已找到');
    }
    
    this.lastMusicBtn = document.getElementById('last-music');      // 下一首按钮
    
    // 调试信息：检查按钮元素是否存在
    if (!this.lastMusicBtn) {
      console.error('下一首按钮元素未找到');
    } else {
      console.log('下一首按钮元素已找到');
    }
    this.playModeBtn = document.getElementById('playMode'); // 播放模式按钮

    // 音量控制
    this.volumnToggle = document.getElementById('volumn-togger');

    // 歌曲信息显示元素
    this.musicTitle = document.querySelector('.music-title');
    this.authorName = document.querySelector('.author-name');
    this.recordImg = document.querySelector('.record-img');

    // 进度条相关元素
    this.progress = document.querySelector('.progress');
    this.progressBar = document.querySelector('.progress-bar');
    this.progressThumb = document.querySelector('.progress-thumb');
    this.playedTime = document.querySelector('.played-time');
    this.audioTime = document.querySelector('.audio-time');

    // 功能按钮
    this.speedBtn = document.getElementById('speed'); // 倍速按钮
    this.mvBtn = document.getElementById('MV'); // MV按钮

    // 背景元素
    this.bodyElement = document.body;
  }

  /**
   * 初始化事件监听器
   * 为所有交互元素绑定事件处理函数
   */
  initEventListeners() {
    // 播放/暂停按钮点击事件
    this.playPauseBtn.addEventListener('click', () => this.togglePlay());

    // 上一首/下一首按钮点击事件
    this.beforeMusicBtn.addEventListener('click', () => {
      console.log('上一首按钮被点击');
      this.prevTrack();
    });
    this.lastMusicBtn.addEventListener('click', () => {
      console.log('下一首按钮被点击');
      this.nextTrack();
    });

    // 播放模式切换按钮点击事件
    this.playModeBtn.addEventListener('click', () => this.changePlayMode());

    // 音量控制滑块事件
    this.volumnToggle.addEventListener('input', (e) => this.setVolume(e.target.value / 100));

    // 进度条点击和鼠标移动事件
    this.progress.addEventListener('click', (e) => this.setProgress(e));
    this.progress.addEventListener('mousemove', (e) => this.updateProgressThumb(e));
    this.progress.addEventListener('mouseenter', () => this.showProgressThumb());
    this.progress.addEventListener('mouseleave', () => this.hideProgressThumb());

    // 倍速控制按钮点击事件
    this.speedBtn.addEventListener('click', () => this.changePlaybackRate());

    // MV按钮点击事件
    this.mvBtn.addEventListener('click', () => this.openMVPage());

    // 音频事件监听
    this.audio.addEventListener('timeupdate', () => this.updateProgress());      // 播放时间更新
    this.audio.addEventListener('ended', () => this.handleTrackEnd());           // 播放结束
    this.audio.addEventListener('loadedmetadata', () => this.updateAudioTime()); // 元数据加载完成

    // 播放和暂停事件
    this.audio.addEventListener('play', () => this.handlePlay());
    this.audio.addEventListener('pause', () => this.handlePause());
  }

  /**
   * 加载指定索引的音乐轨道
   * @param {number} index - 音乐轨道索引
   */
  loadTrack(index) {
    const track = this.tracks[index];

    // 设置音频源和显示信息
    this.audio.src = track.src;
    this.musicTitle.textContent = track.title;
    this.authorName.textContent = track.artist;
    this.recordImg.style.backgroundImage = `url('${track.cover}')`;

    // 切换背景图片
    this.bodyElement.style.backgroundImage = `url('${track.background}')`;

    // 确保添加旋转类（用于唱片动画）
    this.recordImg.classList.add('rotating');

    // 重新加载音频
    this.audio.load();
  }

  /**
   * 切换播放/暂停状态
   */
  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  /**
   * 播放音乐
   */
  play() {
    // 确保音频已加载
    if (this.audio.readyState < 2) {
      this.audio.load();
    }

    // 尝试播放音频
    const promise = this.audio.play();
    if (promise !== undefined) {
      promise.catch(error => {
        console.error('播放失败:', error);
      });
    }
  }

  /**
   * 暂停音乐
   */
  pause() {
    this.audio.pause();
  }

  /**
   * 处理播放事件
   * 当音频开始播放时调用
   */
  handlePlay() {
    this.isPlaying = true;
    this.playPauseBtn.style.backgroundImage = "url('./img/暂停.png')";
    // 开始唱片旋转动画
    this.recordImg.classList.add('playing');
  }

  /**
   * 处理暂停事件
   * 当音频暂停时调用
   */
  handlePause() {
    this.isPlaying = false;
    this.playPauseBtn.style.backgroundImage = "url('./img/继续播放.png')";
    // 停止唱片旋转动画
    this.recordImg.classList.remove('playing');
  }

  /**
   * 播放上一首歌曲
   */
  prevTrack() {
    console.log('prevTrack方法被调用');
    this.currentTrackIndex--;
    if (this.currentTrackIndex < 0) {
      this.currentTrackIndex = this.tracks.length - 1;
    }
    console.log('切换到歌曲索引:', this.currentTrackIndex);
    this.loadTrack(this.currentTrackIndex);
    // 自动播放歌曲
    this.play();
  }

  /**
   * 播放下一首歌曲（根据播放模式）
   */
  nextTrack() {
    console.log('nextTrack方法被调用，当前播放模式:', this.playMode);
    switch (this.playMode) {
      case 1: // 单曲循环
        console.log('单曲循环模式，保持当前索引不变');
        // 保持当前索引不变
        break;
      case 2: // 循环播放(顺序)
        console.log('循环播放模式，顺序播放');
        this.currentTrackIndex++;
        if (this.currentTrackIndex >= this.tracks.length) {
          this.currentTrackIndex = 0;
        }
        break;
      case 3: // 随机播放
        console.log('随机播放模式');
        let newIndex;
        do {
          newIndex = Math.floor(Math.random() * this.tracks.length);
        } while (newIndex === this.currentTrackIndex && this.tracks.length > 1);
        this.currentTrackIndex = newIndex;
        break;
    }
    
    console.log('切换到歌曲索引:', this.currentTrackIndex);
    this.loadTrack(this.currentTrackIndex);
    // 自动播放下一首歌曲
    this.play();
  }

  /**
   * 切换播放模式
   * 在三种模式间循环切换：顺序播放->单曲循环->随机播放->顺序播放...
   */
  changePlayMode() {
    this.playMode = (this.playMode % 3) + 1;
    this.updatePlayModeIcon();

    // 输出当前模式到控制台
    const modeNames = ['', '单曲循环', '循环播放', '随机播放'];
    console.log('播放模式已切换到:', modeNames[this.playMode]);
  }

  /**
   * 更新播放模式图标
   * 根据当前播放模式显示对应的图标
   */
  updatePlayModeIcon() {
    const modeImages = ['', './img/mode1.png', './img/mode2.png', './img/mode3.png'];
    this.playModeBtn.style.backgroundImage = `url('${modeImages[this.playMode]}')`;
  }

  /**
   * 设置音量
   * @param {number} volume - 音量值（0-1）
   */
  setVolume(volume) {
    this.volume = volume;
    this.audio.volume = volume;
  }

  /**
   * 更新进度条显示
   * 根据当前播放时间更新进度条宽度和时间显示
   */
  updateProgress() {
    if (this.audio.duration && !isNaN(this.audio.duration)) {
      const percent = (this.audio.currentTime / this.audio.duration) * 100;
      this.progressBar.style.width = percent + '%';
      this.playedTime.textContent = this.formatTime(this.audio.currentTime);
    }
  }

  /**
   * 更新音频总时长显示
   * 当音频元数据加载完成时调用
   */
  updateAudioTime() {
    if (this.audio.duration && !isNaN(this.audio.duration)) {
      this.audioTime.textContent = this.formatTime(this.audio.duration);
    }
  }

  /**
   * 设置播放进度
   * 点击进度条时调用，跳转到指定位置
   * @param {Event} e - 点击事件对象
   */
  setProgress(e) {
    // 确保音频元数据已加载
    if (!this.audio.duration || isNaN(this.audio.duration)) {
      console.log('音频元数据未加载完成');
      return;
    }

    const rect = this.progress.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const duration = this.audio.duration;

    if (duration && !isNaN(duration)) {
      this.audio.currentTime = pos * duration;

      // 确保在设置进度后继续播放（如果之前是播放状态）
      if (this.isPlaying && this.audio.paused) {
        this.play();
      }
    }
  }

  /**
   * 更新进度条小圆点位置
   * 鼠标在进度条上移动时调用
   * @param {Event} e - 鼠标移动事件对象
   */
  updateProgressThumb(e) {
    const rect = this.progress.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const percent = Math.max(0, Math.min(100, pos * 100));
    this.progressThumb.style.left = percent + '%';
  }

  /**
   * 显示进度条小圆点
   * 鼠标进入进度条时调用
   */
  showProgressThumb() {
    this.progressThumb.style.display = 'block';
  }

  /**
   * 隐藏进度条小圆点
   * 鼠标离开进度条时调用
   */
  hideProgressThumb() {
    this.progressThumb.style.display = 'none';
  }

  /**
   * 处理音乐播放结束事件
   * 当一首歌曲播放完毕时调用
   */
  handleTrackEnd() {
    // 确保在播放结束后继续播放下一首
    this.nextTrack();

    // 自动播放下一首歌曲
    this.play();
  }

  /**
   * 切换播放速度
   * 在预设的速度选项间循环切换
   */
  changePlaybackRate() {
    // 切换到下一个播放速度
    this.currentRateIndex = (this.currentRateIndex + 1) % this.playbackRates.length;
    this.playbackRate = this.playbackRates[this.currentRateIndex];

    // 应用新的播放速度
    this.audio.playbackRate = this.playbackRate;

    // 更新按钮显示
    this.speedBtn.textContent = this.playbackRate + 'X';

    console.log('播放速度已切换到:', this.playbackRate + 'X');
  }

  /**
   * 打开MV页面
   * 点击MV按钮时调用，跳转到mv.html页面
   */
  openMVPage() {
    const currentTrack = this.tracks[this.currentTrackIndex];
    // 跳转到mv.html页面，并传递当前歌曲的MV视频路径、歌曲信息和当前歌曲索引
    window.location.href = `mv.html?video=${encodeURIComponent(currentTrack.mv)}&title=${encodeURIComponent(currentTrack.title)}&artist=${encodeURIComponent(currentTrack.artist)}&index=${this.currentTrackIndex}`;
  }

  /**
   * 格式化时间显示
   * 将秒数转换为 mm:ss 格式
   * @param {number} seconds - 秒数
   * @returns {string} 格式化后的时间字符串
   */
  formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  }
}

/**
 * 页面加载完成后初始化播放器
 */
document.addEventListener('DOMContentLoaded', () => {
  try {
    window.musicPlayer = new MusicPlayer();
    console.log('MusicPlayer初始化成功');
  } catch (error) {
    console.error('MusicPlayer初始化失败:', error);
  }
});