'use client';

import { useParams } from 'next/navigation';
import { ClassChatRoom } from '@/components/class-chat/ClassChatRoom';

export default function StudentClassChatPage() {
  const params = useParams();
  const id = params.id as string;

  return (
    <div className="h-full w-full">
      <ClassChatRoom classroomId={id} backHref={`/dashboard/classes/${id}`} />
    </div>
  );
}
