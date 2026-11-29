import {computed, inject, Injectable, signal} from '@angular/core'
import {FoldersService} from '../folders/folders.service'
import {Note} from '../models'
import {weekId} from '../folders/week'
import {HttpClient} from '@angular/common/http'
import {API_URL} from '../app.config';


interface NoteDto
{
  id: number
  name: string
  start_time: string
}

type ServerNote = Omit<Note, 'tags'>


function parseServerDate(value:string):Date
{
  return new Date(/Z|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`)
}

function toServerNote(dto:NoteDto):ServerNote
{
  return {
    id: dto.id,
    name: dto.name,
    folderId: weekId(parseServerDate(dto.start_time)),
  }
}


@Injectable({providedIn: 'root'})
export class NotesService
{
  private readonly http = inject(HttpClient)
  private readonly foldersService = inject(FoldersService)

  readonly search = signal('')
  readonly selectedTags = signal<string[]>([])
  readonly loading = signal(false)
  readonly error = signal('')

  readonly highlightedId = signal<number|null>(this.readNoteParam())

  private readonly serverNotes = signal<ServerNote[]>([])

  private readonly tagsById = signal<Record<number, string[]>>({})

  private readonly all = computed<Note[]>(() =>
    this.serverNotes().map((note) => ({
      ...note,
      tags: this.tagsById()[note.id] ?? []
    })),
  )

  readonly tags = computed(() => [...new Set(this.all().flatMap((note) => note.tags))].sort())


  readonly notes = computed(() => {
    const folderId = this.foldersService.selectedId()
    const tags = this.selectedTags()
    const query = this.search().trim().toLowerCase()

    return this.all().filter((note) =>
      (folderId === null || note.folderId === folderId) &&
      tags.every((tag) => note.tags.includes(tag)) &&
      note.name.toLowerCase().includes(query),
    )
  })


  constructor() {
    this.reload()
  }


  reload():void
  {
    this.loading.set(true)
    this.error.set('')

    this.http.get<NoteDto[]>(`${API_URL}/get_notes`).subscribe({
      next: (notes) => {
        this.serverNotes.set(notes.map(toServerNote))
        this.loading.set(false)
      },
      error: () => {
        this.error.set('Не удалось загрузить заметки, проверь бэк и CORS')
        this.loading.set(false)
      },
    })
  }

  addTag(noteId:number, tag:string):void
  {
    const clean = tag.trim().toLowerCase()
    if (!clean) return

    this.tagsById.update((map) => {
      const current = map[noteId] ?? []
      return current.includes(clean) ? map : {...map, [noteId]: [...current, clean]}
    })
  }

  removeTag(noteId:number, tag:string):void
  {
    this.tagsById.update((map) => ({...map, [noteId]: (map[noteId] ?? []).filter((t) => t !== tag)}))

    if (!this.all().some((note) => note.tags.includes(tag)))
    {
      this.selectedTags.update((tags) => tags.filter((t) => t !== tag))
    }
  }

  toggleTag(tag:string):void
  {
    this.selectedTags.update((tags) =>
      tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag],
    )
  }

  clearFilters():void
  {
    this.search.set('')
    this.selectedTags.set([])
    this.foldersService.selectedId.set(null)
  }


  private readNoteParam():number|null
  {
    const value = new URLSearchParams(window.location.search).get('note')
    const id = value ? Number(value) : NaN

    return Number.isInteger(id) ? id : null
  }
}

