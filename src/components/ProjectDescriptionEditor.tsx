"use client";

import { useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  Heading,
  Italic,
  Link,
  List,
  Paragraph,
  Underline,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

type ProjectDescriptionEditorProps = {
  data: string;
  onChange: (value: string) => void;
};

export default function ProjectDescriptionEditor({ data, onChange }: ProjectDescriptionEditorProps) {
  const [initialData] = useState(data);

  return (
    <div className="project-description-editor">
      <CKEditor
        editor={ClassicEditor}
        data={initialData}
        aria-label="Deskripsi lengkap"
        config={{
          licenseKey: "GPL",
          plugins: [Essentials, Paragraph, Heading, Bold, Italic, Underline, Link, List, BlockQuote],
          toolbar: {
            items: [
              "undo", "redo", "|", "heading", "|", "bold", "italic", "underline",
              "|", "link", "bulletedList", "numberedList", "blockQuote",
            ],
            shouldNotGroupWhenFull: true,
          },
          heading: {
            options: [
              { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
              { model: "heading2", view: "h2", title: "Heading 2", class: "ck-heading_heading2" },
              { model: "heading3", view: "h3", title: "Heading 3", class: "ck-heading_heading3" },
            ],
          },
          link: {
            addTargetToExternalLinks: true,
            defaultProtocol: "https://",
          },
        }}
        onChange={(_, editor) => onChange(editor.getData())}
        onError={(error, details) => {
          console.error("Project description editor failed:", details.phase, error);
        }}
      />
    </div>
  );
}
