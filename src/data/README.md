# Study Library Data

This directory contains the static structured syllabus data for the Study Library.

## Directory Structure

```
data/
  {university}/
    university.json           University metadata
    {scheme}/
      scheme.json             Scheme metadata + semester list
      {branch}/
        {semesterN}/
          branch.json         Branch definition: core, labs, electiveGroups (referencing subject files)
          subjects/
            {subject}.json    Full subject: modules + topics + resources
```

## Adding a New Semester

1. Create `{university}/{scheme}/{branch}/{semesterN}/` directory
2. Add `branch.json` with `coreSubjectFiles`, `labSubjectFiles`, `electiveGroups`
3. Add one JSON file per subject in `subjects/`
4. Update `scheme.json` to set `hasData: true` for that semester and list the branch

## Adding a New University

1. Create a new top-level directory under `data/`
2. Add `university.json` with the university metadata
3. Follow the same scheme → semester → branch structure

## Subject JSON Shape

```json
{
  "id": "unique-subject-id",
  "name": "Subject Name",
  "type": "core | elective | lab",
  "modules": [
    {
      "id": "module-id",
      "title": "Module 1: Title",
      "topics": [
        {
          "id": "topic-id",
          "title": "Topic Title",
          "estimatedMinutes": 45,
          "difficulty": "easy | medium | hard",
          "xp": 30,
          "resources": []
        }
      ]
    }
  ]
}
```

## Resources

Each topic has a `resources` array (empty initially). Resources will be populated in Sub-Task 6 (Supabase integration).

Resource shape:
```json
{
  "id": "resource-id",
  "type": "notes | videos | pyqs | references | quiz | flashcards | ai_summary",
  "title": "Resource Title",
  "url": "https://...",
  "isPremium": false,
  "isAvailable": true
}
```
