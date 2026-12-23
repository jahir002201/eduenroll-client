export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  student_id: string;
  course_id: string;
  created_at: string;
  updated_at: string;
  student: {
    id: string;
    name: string;
    avatar?: string | null;
  };
}

export interface ReviewListResponse {
  reviews: Review[];
  averageRating: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
