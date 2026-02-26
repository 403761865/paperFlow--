#let academic(
  title: "Title",
  authors: (),
  abstract: [],
  body
) = {
  set page(paper: "a4", margin: 2cm)
  set text(font: ("Times New Roman", "SimSun"), size: 12pt)

  // Title
  align(center)[
    #text(18pt, weight: "bold", title)
    #v(1em)
  ]

  // Authors
  if authors != none and authors != () {
    align(center)[
      #authors.join(", ")
      #v(1em)
    ]
  }

  // Abstract
  if abstract != [] {
    align(center)[*Abstract*]
    par(first-line-indent: 0pt)[#abstract]
    v(2em)
  }

  // Body
  set par(first-line-indent: 2em)
  body
}
