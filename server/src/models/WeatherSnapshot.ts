import mongoose, { Schema } from 'mongoose';

export interface WeatherSnapshotDocument extends mongoose.Document {
  locationName: string;
  latitude: number;
  longitude: number;
  temperature: number;
  apparentTemperature: number;
  windSpeed: number;
  weatherCode: number;
  summary: string;
  observedAt: Date;
  createdAt: Date;
}

const weatherSnapshotSchema = new Schema<WeatherSnapshotDocument>(
  {
    locationName: { type: String, required: true, trim: true, index: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    temperature: { type: Number, required: true },
    apparentTemperature: { type: Number, required: true },
    windSpeed: { type: Number, required: true },
    weatherCode: { type: Number, required: true },
    summary: { type: String, required: true },
    observedAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const WeatherSnapshot = mongoose.model<WeatherSnapshotDocument>(
  'WeatherSnapshot',
  weatherSnapshotSchema,
);
