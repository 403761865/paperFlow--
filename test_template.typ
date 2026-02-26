
#import "backend/templates/academic.typ": academic

#show: academic.with(
  title: "Test Title",
  authors: ("Test Author",),
  abstract: [Test Abstract],
)

= Introduction
This is a test document.
