# Local-preview fix: Liquid 4.0.3 (pinned by the github-pages gem) calls
# String#tainted?, which Ruby 3.2+ removed. GitHub Pages ignores _plugins/,
# so this has no effect on your deployed site.
class Object
  def tainted?; false; end unless method_defined?(:tainted?)
  def taint; self; end unless method_defined?(:taint)
  def untaint; self; end unless method_defined?(:untaint)
end
