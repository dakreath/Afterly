export type RequestStatus = "open" | "resolved";

export type NotificationKind = "reply" | "message";

/** How a student's name appears to classmates. */
export type NameDisplay = "full" | "first" | "nickname" | "anonymous";

export interface Student {
  id: string;
  /** Full name, as entered when joining. */
  name: string;
  email: string;
  nickname?: string;
  /** Defaults to the full name. */
  showNameAs?: NameDisplay;
  /** Profile photo as a data URL (demo only; hidden while the student is anonymous). */
  photo?: string;
  /** Courses the student offered to help with; they appear on Students while this has any. */
  helpCourseIds?: string[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
}

export interface PublicReply {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
  /** The reply this answers; replies nest to any depth. */
  parentId?: string;
  /** One emoji per student, keyed by student id. */
  reactions?: Record<string, string>;
  /** The author changed the text after posting it. */
  edited?: boolean;
  /** The author deleted it; a "deleted" placeholder keeps its answers in context. */
  deleted?: boolean;
  /** One optional image, such as a photo of handwritten notes. */
  image?: ImageAttachment;
}

export interface ChatMessage {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
  voiceDataUrl?: string;
  voiceMimeType?: string;
  voiceDurationSeconds?: number;
  image?: ImageAttachment;
  /** The author changed the text after sending it. */
  edited?: boolean;
  /** The author deleted it; the chat keeps a "deleted" placeholder in its place. */
  deleted?: boolean;
  /** One emoji per student, keyed by student id. */
  reactions?: Record<string, string>;
}

export interface ImageAttachment {
  id: string;
  name: string;
  mimeType: string;
  dataUrl: string;
}

export interface HelpRequest {
  id: string;
  courseId: string;
  authorId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  status: RequestStatus;
  replies: PublicReply[];
  attachment?: ImageAttachment;
  chatPartnerId?: string;
  /** The reply the asker marked as helpful, shown to everyone as the accepted answer. */
  acceptedReplyId?: string;
  chatMessages: ChatMessage[];
}

export interface DemoNotification {
  id: string;
  recipientId: string;
  actorId?: string;
  requestId: string;
  kind: NotificationKind;
  text: string;
  createdAt: string;
  read: boolean;
}

export interface DemoState {
  currentUserId: string;
  students: Student[];
  courses: Course[];
  requests: HelpRequest[];
  notifications: DemoNotification[];
}