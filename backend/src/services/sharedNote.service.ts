import { prisma } from '../config/database';

export class SharedNoteService {
  async getNote(pairId: string) {
    let note = await prisma.sharedNote.findUnique({ where: { pairId } });
    if (!note) {
      note = await prisma.sharedNote.create({
        data: {
          pairId,
          title: 'Our Notes',
          content: { ops: [] },
        },
      });
    }
    return note;
  }

  async updateNote(pairId: string, editorId: string, delta: object, version: number) {
    const note = await this.getNote(pairId);

    const [updated] = await prisma.$transaction([
      prisma.sharedNote.update({
        where: { pairId },
        data: {
          content: delta as any,
          version: note.version + 1,
        },
      }),
      prisma.sharedNoteEdit.create({
        data: {
          noteId: note.id,
          editorId,
          delta: delta as any,
          version: note.version + 1,
        },
      }),
    ]);

    return updated;
  }
}

export const sharedNoteService = new SharedNoteService();
