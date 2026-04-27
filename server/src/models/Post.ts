import mongoose, { Schema } from 'mongoose';

export interface CommentDocument {
  author: string;
  body: string;
  createdAt: Date;
}

export interface PostDocument extends mongoose.Document {
  title: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  category: string;
  tags: string[];
  likes: number;
  comments: CommentDocument[];
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<CommentDocument>(
  {
    author: { type: String, required: true, trim: true, default: 'Anonymous' },
    body: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const postSchema = new Schema<PostDocument>(
  {
    title: { type: String, required: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    imageUrl: { type: String, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    tags: [{ type: String, trim: true }],
    likes: { type: Number, default: 0, min: 0 },
    comments: [commentSchema],
  },
  { timestamps: true },
);

postSchema.index({ title: 'text', excerpt: 'text', content: 'text', tags: 'text' });

export const Post = mongoose.model<PostDocument>('Post', postSchema);
