export type Channel = {
  name: string
  url?: string
}

export interface CustomMutationObserver extends MutationObserver {
  name: string
  onDisconnect?: () => void
}

export type Disconnectable = {disconnect: () => void}

export type PlaybackControllerPlayer = HTMLElement & {
  loadVideoById?: (videoId: string, startSeconds: number) => void
  getPlayerState?: () => number
  getPlayerStateObject?: () => Record<string, boolean>
  getPlayerResponse?: () => {
    videoDetails?: {videoId?: string, isLive?: boolean}
    playabilityStatus?: {status?: string, errorScreen?: {playerErrorMessageRenderer?: {playerCaptchaViewModel?: unknown}}}
    playerConfig?: {playbackStartConfig?: {startSeconds?: number}}
  }
  getVideoData?: () => {video_id?: string}
  getProgressState?: () => {current?: number}
  getStatsForNerds?: () => {
    buffer_health_seconds?: string
    resolution?: string
    debug_info?: string
  }
}

export type VideoQuality =
  | 'default'
  | 'highest'
  | 'hd2160'
  | 'hd1440'
  | 'hd1080'
  | 'hd720'
  | 'large'
  | 'medium'
  | 'small'
  | 'tiny'

export type VideoQualityData = {
  quality?: string
  qualityLabel?: string
  formatId?: string
  isPlayable?: boolean
  paygatedQualityDetails?: unknown
}

export type VideoQualityPlayer = HTMLElement & {
  getAvailableQualityData?: () => VideoQualityData[]
  getAvailableQualityLevels?: () => string[]
  getPlayerResponse?: () => {videoDetails?: {videoId?: string}}
  getPreferredQuality?: () => string
  getVideoData?: () => {video_id?: string}
  setPlaybackQualityRange?: (minQuality: string, maxQuality?: string, formatId?: string) => void
}

export type EmbedSettings = Pick<UserSettings,
  | 'hideEmbedPauseOverlay'
  | 'hideEmbedShareButton'
  | 'hideEndCards'
  | 'hideEndVideos'
  | 'hideInfoPanels'
  | 'removePink'
>

export type PropertyHook = {
  get: () => any
  watchers: Map<object, PropertyWatcher>
}

export type PropertyWatcher = {
  onChange?: (value: any) => void
  getValue?: (value: any, name: string) => any
}

export type Locale = {
  [key in LocaleKey]?: string
}

export type LocaleKey =
  | 'ADS_BLOCKED'
  | 'AUTO_GENERATED'
  | 'CLIP'
  | 'COLLABORATORS'
  | 'EXPERIENCING_INTERRUPTIONS'
  | 'HIDE_CHANNEL'
  | 'LOW_VIEWS_RE'
  | 'MINIPLAYER'
  | 'MIXES'
  | 'ORIGINAL'
  | 'SEARCH'
  | 'SHARE'
  | 'SHORTS'
  // This needs to match both innerText and textContent
  | 'STREAMED_METADATA_INNERTEXT_RE'
  | 'STREAMED_TITLE_ARIA_LABEL_RE'
  | 'TAKE_SNAPSHOT'
  | 'THANKS'
  | 'UNHIDE_CHANNEL'

export type StoredConfig = {
  /** Collapsed option groups in options */
  collapsedGroups?: string[]
  /** Log and display debug info */
  debug?: boolean
  /** Log stats for getElement() calls */
  debugLogGetElementStats?: boolean
  /** Log grid observer activity */
  debugLogGridObservers?: boolean
  /** Highlight elements instead of hiding them */
  debugManualHiding?: boolean
  /** Disable extension functionality without disabling the extension itself */
  enabled?: boolean
  /** The last app layout which was active when the page script ran */
  lastLayout?: Version
  /** Options appearance override - automatic follows the detected browser */
  optionsStyle?: 'automatic' | import('./shared/options-theme').OptionsStyle
  /** Next release threshold whose storage migration must complete */
  pendingStorageMigration?: string
  /** We only store settings the user has actually interacted with */
  settings?: Partial<UserSettings>
  /** Selected tab in options */
  tab?: 'features' | 'settings'
}

export type StoredConfigKey = keyof StoredConfig

export type UserSettings = {
  blockAds: boolean
  disableAIGeneratedChapters: boolean
  disableAmbientMode: boolean
  disableAutoplay: boolean
  disableHomeFeed: boolean
  disableShortsScrolling: boolean
  disableStableVolume: boolean
  hiddenChannels: Channel[]
  hideAI: boolean
  hideAskButton: boolean
  hideAutoDubbed: boolean
  hideChannelBanner: boolean
  hideChannelWatermark: boolean
  hideChannels: boolean
  hideCollaborations: boolean
  hideCommentGifs: boolean
  hideComments: boolean
  hideHiddenVideos: boolean
  hideHomeCategories: boolean
  hideInfoPanels: boolean
  hideLive: boolean
  hideLowViews: boolean
  hideMembersOnly: boolean
  hideMetadata: boolean
  hideMixes: boolean
  hideMoviesAndTV: boolean
  hideNextButton: boolean
  hidePlaylists: boolean
  // TODO Default to true if we can detect the user doesn't have premium
  hidePremiumUpsells: boolean
  hideRelated: boolean
  hideShareThanksClip: boolean
  hideShorts: boolean
  hideShortsMusicLink: boolean
  hideShortsRelatedLink: boolean
  hideShortsSuggestedActions: boolean
  hideSponsored: boolean
  hideStreamed: boolean
  hideSuggestedSections: boolean
  hideThumbnailBadges: boolean
  hideUpcoming: boolean
  hideVoiceSearch: boolean
  hideWatched: boolean
  hideWatchedThreshold: string
  playerHideFullScreenControls: boolean
  playerHideFullScreenMoreVideos: boolean
  redirectShorts: boolean
  removePink: boolean
  revertTitleFont: boolean
  showFullVideoTitles: boolean
  stopShortsLooping: boolean
  useSquareCorners: boolean
  videoQuality: VideoQuality
  // Desktop only
  addTakeSnapshot: boolean
  alwaysUseOriginalAudio: boolean
  alwaysUseTheaterMode: boolean
  animateHiding: boolean
  disableContinueWatching: boolean
  disableNumberKeySeeking: boolean
  disableThemedHover: boolean
  disableVideoPreviews: boolean
  displayHomeGridAsList: boolean
  displaySubscriptionsGridAsList: boolean
  downloadTranscript: boolean
  enforceTheme: 'default' | 'device' | 'dark' | 'light',
  fixGhostCards: boolean
  fullSizeTheaterMode: boolean
  fullSizeTheaterModeHideHeader: boolean
  fullWidthChannelPage: boolean
  hideAskYouTubeSearch: boolean
  hideChat: boolean
  hideChatFullScreen: boolean
  hideCreateButton: boolean
  hideEndCards: boolean
  hideEndVideos: boolean
  hideExperiencingInterruptions: boolean
  hideJumpAheadButton: boolean
  hideMerchEtc: boolean
  hideNotifications: boolean
  hideRelatedBelow: boolean
  hideSidebarSubscriptions: boolean
  hideSidebarWhenEmpty: boolean
  hideShortsMetadataUntilHover: boolean
  hideShortsRemixButton: boolean
  hideSubscriptionsLatestBar: boolean
  hideViewsIcon: boolean
  minimumGridItemsPerRow: 'auto' | '+1' | '+2' | '+3' | '3' | '4' | '5' | '6'
  minimumShortsPerRow: 'auto' | '4' | '5' | '6' | '7' | '8' | '9'
  pauseChannelTrailers: boolean
  playerFixFullScreenButton: boolean
  playerHideFullScreenMoreActions: boolean
  playerHideFullScreenTitle: boolean
  playerHideFullScreenVoting: boolean
  playerHideSeekIndicator: boolean
  playerKeepControlsVisibleWhenSeeking: boolean
  playerControlsBg: 'default' | 'blur' | 'transparent'
  playerRemoveDelhiExperimentFlags: boolean
  redirectChannelToVideos: boolean
  redirectLogoToSubscriptions: boolean
  restoreClassicSidebar: boolean
  restoreMiniplayerButton: boolean
  restoreSidebarYouLinks: boolean
  revertGiantRelated: boolean
  revertWatchLayout: boolean
  searchThumbnailSize: 'large' | 'medium' | 'small' | 'xsmall'
  showChannelHeadersInListView: boolean
  showViewsOnSeparateLine: boolean
  sidebarYouAboveSubscriptions: boolean
  snapshotFormat: 'jpeg' | 'png'
  snapshotQuality: string
  tidyGuideSidebar: boolean
  // Mobile only
  allowBackgroundPlay: boolean
  hideExploreButton: boolean
  hideHomePosts: boolean
  hideOpenApp: boolean
  hideSubscriptionsChannelList: boolean
  mobileGridView: boolean
  hideEmbedPauseOverlay: boolean
  hideEmbedShareButton: boolean
}

export type PageSettings = Omit<UserSettings, 'hideEmbedPauseOverlay' | 'hideEmbedShareButton'>

export type UserSettingsKey = keyof UserSettings

export type StoredConfigMessage = {
  type: 'initial' | 'change'
  config: Partial<StoredConfig>
}

export type Version = 'mobile' | 'desktop'